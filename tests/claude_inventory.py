"""Check Claude Code MCP handshakes with isolated settings, no login or model turn."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile


def inventory(servers):
    cli = os.environ.get("CLAUDE_CLI", "claude")
    command = ["node", cli] if cli.endswith(".js") else [cli]
    with tempfile.TemporaryDirectory() as root:
        settings = Path(root) / ".claude.json"
        settings.write_text(json.dumps({"mcpServers": servers}), encoding="utf-8")
        env = {"HOME": root, "PATH": os.environ["PATH"], "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC": "1"}
        run = subprocess.run(command + ["mcp", "list"], cwd=root, env=env,
                             capture_output=True, text=True, timeout=30)
        for key in servers:
            if not any(key + ":" in line and "Connected" in line for line in run.stdout.splitlines()):
                raise RuntimeError("Claude Code could not connect to " + key)
            print("Claude Code connected:", key)
        run.check_returncode()


if __name__ == "__main__":
    if len(sys.argv) > 1:
        inventory({"luna_static": {"type": "stdio", "command": sys.argv[1],
                                  "args": ["--origin", "https://example.com"]}})
    else:
        inventory(json.load(sys.stdin)["mcpServers"])
