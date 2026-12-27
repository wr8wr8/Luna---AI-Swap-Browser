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
            time.sleep(1)
            browser = pw.chromium.connect_over_cdp(f"http://127.0.0.1:{port}")
            ctx = browser.contexts[0]
            ctx.route("https://**/*", lambda route: route.abort("connectionrefused"))
            ctx.route("https://luna.test/**", lambda route: route.fulfill(
                content_type="text/html", body="<title>Local page</title><input style='margin:120px' id='typing'>"))
            ctx.route("https://duckduckgo.com/**", lambda route: route.fulfill(
                content_type="text/html", body="<title>Search result</title>"))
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
                home.wait_for_function("i=>live[state.profiles[i].id]?.tabs?.length===1", arg=i, polling=100)
                measure(f"profiles-{i+1}", root)
                window = [p for p in ctx.pages if p.url.endswith("/browser.html")][-1]
                if not i:
                    address = window.locator("form input")
                    address.click()
                    window.keyboard.type("git")
                    window.locator("#suggestions").get_by_text("github.com", exact=False).first.wait_for(timeout=4000)
                    window.keyboard.press("Control+a" if sys.platform != "darwin" else "Meta+a")
                    window.keyboard.type("https://broken.test/")
                    window.keyboard.press("Enter")
                    window.locator("#panel.navigation-error").wait_for(timeout=5000)
                    address.click()
                    address.select_text()
                    window.keyboard.type("luna.test")
                    window.keyboard.press("Enter")
                    window.wait_for_function("()=>address.startsWith('https://luna.test')", timeout=5000)
                    site = next(p for p in ctx.pages if p.url.startswith("https://luna.test"))
                    site.wait_for_load_state()
                    site.wait_for_function("()=>document.readyState==='complete'")
                    site.wait_for_timeout(1100)
                    site.locator("#typing").click()
                    assert site.evaluate("document.activeElement.id") == "typing"
                    site.keyboard.type("test")
                    assert site.locator("#typing").input_value() == "test"
                    for iteration in range(3):
                        with ctx.expect_page() as tab:
                            window.locator('[data-a="new"]').click()
                        blank = tab.value
                        blank.wait_for_url("**/blank.html?**", wait_until="load")
                        # Wait for the widget layout and the native content view to paint.
                        blank.wait_for_function("()=>document.querySelector('#rows label') && document.fonts.status==='loaded'")
                        blank.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))")
                        query = blank.locator("form input")
                        query.click()
                        assert query.evaluate("e=>e===document.activeElement"), "New tab input did not receive focus"
                        text = f"luna search {iteration}"
                        blank.keyboard.type(text)
                        assert query.input_value() == text, repr(query.input_value())
                        blank.keyboard.press("Enter")
                        blank.wait_for_url("https://duckduckgo.com/?q=" + text.replace(" ", "%20"), timeout=15000)
                        print("Verified new tab search", blank.url, flush=True)
                        with blank.expect_event("close"):
                            window.locator('[role="tab"] button').last.click()
                    print("Navigation, error recovery, website input and search passed", flush=True)
                window.locator('[data-a="home"]').click()
                home.wait_for_selector("article")

            windows = [p for p in ctx.pages if p.url.endswith("/browser.html")]
            assert len(windows) == 2
            windows[1].evaluate("setTimeout(()=>bar.send('close',current),100)")
            home.wait_for_function("()=>!live[state.profiles[1].id]")
            home.wait_for_selector("article")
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
                windows[0].evaluate("setTimeout(()=>bar.send('close',current),100)")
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
