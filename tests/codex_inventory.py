"""Verify Luna tool discovery with the Codex app-server. No model or turn."""
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path


def inventory(config):
    with tempfile.TemporaryDirectory() as root:
        path = Path(root) / "config.toml"
        path.write_text(config, encoding="utf-8")
        env = {"PATH": os.environ["PATH"], "CODEX_HOME": root, "HOME": root}
        proc = subprocess.Popen(
            ["codex", "app-server"], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
            cwd=root, env=env, text=True, stderr=subprocess.DEVNULL,
        )

        def request(method, params, number=None):
            data = {"method": method, "params": params}
            if number is not None:
                data["id"] = number
            print(json.dumps(data), file=proc.stdin, flush=True)
            if number is None:
                return
            for line in proc.stdout:
                response = json.loads(line)
                if response.get("id") == number:
                    if "error" in response:
                        raise RuntimeError(method + " failed")
                    return response["result"]
            raise RuntimeError("Client stopped before " + method)

        try:
            request("initialize", {"clientInfo": {"name": "luna_tests", "version": "1.0"}}, 1)
            request("initialized", {})
            rows = request("mcpServerStatus/list", {}, 2)["data"]
            return {r["name"]: set(r["tools"]) for r in rows}
        finally:
            proc.stdin.close()
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()


if __name__ == "__main__":
    if len(sys.argv) > 1:
        result = inventory('[mcp_servers.luna]\ncommand = ' + json.dumps(sys.argv[1]) +
                           '\nargs = ["--origin", "https://example.com"]\n')
        assert len(result["luna"]) == 4
    else:
        config = ""
        for key, agent in zip(["editor", "viewer"], json.load(sys.stdin), strict=True):
            config += f'[mcp_servers.{key}]\ncommand = {json.dumps(agent["command"])}\n'
            config += 'env = { LUNA_SESSION = ' + json.dumps(agent["session"]) + ' }\n'
        result = inventory(config)
        assert len(result["editor"]) == 17 and len(result["viewer"]) == 15
        assert result["editor"] - result["viewer"] == {"click", "fill"}
    print({name: len(tools) for name, tools in result.items()})
