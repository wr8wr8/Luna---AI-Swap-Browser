"""Freshly extracted portable archives only. No account or real web requests."""
import json
import os
import statistics
import subprocess
import sys
import time
from pathlib import Path

import psutil
from playwright.sync_api import sync_playwright


def sample(root):
    processes = [root, *root.children(recursive=True)]
    unique = rss = 0
    complete = True
    for process in processes:
        rss += process.memory_info().rss
        try:
            unique += process.memory_full_info().uss
        except (psutil.AccessDenied, AttributeError):
            complete = False
    return len(processes), rss, unique if complete else None


def measure(label, root):
    time.sleep(2)
    rows = []
    for _ in range(7):
        try:
            rows.append(sample(root))
        except psutil.NoSuchProcess:
            pass
        time.sleep(0.2)
    assert len(rows) >= 3 and min(row[0] for row in rows) >= 3
    count, rss, unique = [
        statistics.median(values) if None not in values else None
        for values in zip(*rows)
    ]
    print("LUNA_BENCH", json.dumps(dict(
        stage=label, processes=count, rssMiB=round(rss/2**20, 2),
        ussMiB=round(unique/2**20, 2) if unique else None
    )), flush=True)


def run():
    base = Path(sys.argv[1]).resolve()
    args = []
    if sys.platform.startswith("linux"):
        exe = Path(os.environ["ELECTRON"])
        args = [str(Path(__file__).resolve().parents[1] / "desktop")]
    elif sys.platform == "darwin":
        exe = base / "Luna.app/Contents/MacOS/Luna"
    else:
        exe = base / "Luna-win32-x64/Luna.exe"
        base = exe.parent
    data = base / "Data"
    if data.exists():
        raise ValueError("Use a fresh extraction without personal data")
    with sync_playwright() as pw:
        proc = subprocess.Popen([str(exe), "--remote-debugging-port=0", *args], cwd=base,
                                env={**os.environ, "LUNA_TEST_DATA": str(data)})
        try:
            root = psutil.Process(proc.pid)
            port_file = data / "DevToolsActivePort"
            for _ in range(300):
                if port_file.exists() and port_file.stat().st_size:
                    break
                assert proc.poll() is None
                time.sleep(0.1)
            port = int(port_file.read_text().splitlines()[0])
            browser = pw.chromium.connect_over_cdp(f"http://127.0.0.1:{port}")
            ctx = browser.contexts[0]
            ctx.route("https://**/*", lambda route: route.abort())
            for _ in range(150):
                home = next((p for p in ctx.pages if p.url.endswith("/index.html")), None)
                if home:
                    break
                if not ctx.pages:
                    ctx.wait_for_event("page", timeout=15000)
                ctx.pages[0].wait_for_timeout(100)
            assert home
            home.wait_for_selector("article")
            measure("picker", root)
            for i in range(2):
                home.evaluate("""i=>{
                    state.start='new'
                    return launch({...state.profiles[i],device:3,poll:false})
                }""", i)
                home.wait_for_function("i=>live[state.profiles[i].id]?.tabs?.length===1", arg=i)
                measure(f"profiles-{i+1}", root)
            windows = [p for p in ctx.pages if p.url.endswith("/browser.html")]
            assert len(windows) == 2
            windows[1].close()
            home.wait_for_function("()=>!live[state.profiles[1].id]")
            home.bring_to_front()
            home.evaluate("openSettings()")
            home.locator('[data-group="speed"]').click()
            home.locator('[data-key="unloadDashboard"]').check()
            home.locator('#done').click()
            with home.expect_event("close", timeout=10000):
                home.locator("article .launch").first.click(no_wait_after=True)
            measure("profiles-1-no-picker", root)
            with ctx.expect_page() as reopened:
                windows[0].evaluate("bar.send('settings')")
            home = reopened.value
            home.wait_for_selector("#prefs[open]")
            assert home.evaluate("state.unloadDashboard")
            home.locator('#done').click()
            with home.expect_event("close", timeout=10000):
                home.locator("article .launch").first.click(no_wait_after=True)
            with ctx.expect_page() as restored:
                windows[0].close()
            home = restored.value
            home.wait_for_selector("article")
            assert not home.evaluate("Object.keys(live).length")
            print("LUNA_BENCH restored", flush=True)
            home.close()
            proc.wait(timeout=15)
        finally:
            if proc.poll() is None:
                proc.terminate()


if __name__ == "__main__":
    run()
