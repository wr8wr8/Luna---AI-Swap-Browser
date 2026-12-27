# Luna MCP

Luna exposes a local MCP stdio server. Start one client process per session. The Rust executable is named `luna-mcp` on macOS and `luna-mcp.exe` on Windows. The installed macOS app includes the server in `Luna.app/Contents/Resources`. The desktop ZIP includes it beside the application. Do not separate it from the application if using generated configurations.

## Static pages without Electron

For a fixed origin, the server can read static HTTPS responses using the operating system curl program. No login, JavaScript execution, browser cookies, interaction or automatic redirect following. Set a single origin without a trailing slash. This is a simple text reader for UTF-8 documents up to 2 MiB. Output is bounded and may miss content in malformed, dynamic, localized or complex pages. Only root-relative and HTTPS links are extracted. A tool call is a real network request and uses system proxy settings, not Luna profile proxy settings.

```sh
codex mcp add luna-docs -- /absolute/path/luna-mcp --origin https://example.com
claude mcp add luna-docs -- /absolute/path/luna-mcp --origin https://example.com
```

For Windows, use an absolute path ending in `.exe`. You can test without an AI service.

```sh
./luna-mcp --read https://example.com/
```

## Interactive profiles

1. Open Luna, keep your normal profile open, choose **MCP** in the profile picker and enter a label.
2. Enter each allowed top-level HTTPS origin separated by commas. Only standard HTTPS ports are supported. Paths in the input do not restrict access to individual pages. Use a separate test account. Do not enter personal data.
3. By default an agent can read, navigate, open and close its own tabs, scroll and capture the screen of its assigned tab. Enable **Разрешить клики и ввод текста** only if you intend to let this agent act on websites. A click can submit a form or change account data.
4. Choose **Открыть профиль агента**. Copy **TOML · MCP** to the local Codex configuration or **Claude · JSON** to the local MCP client configuration. Merge the generated server entry without replacing unrelated entries. Reconnect the client. Never commit the configuration to Git or send it to a model.
5. For two agents create two sessions with separate configurations. Sessions expire when the corresponding window closes. Pause blocks new requests. A network action already started may still finish. Disconnect closes the agent window and invalidates the session. Recreate the configuration for a new session.

The bridge listens on an ephemeral IPv4 loopback port with a random per-window token passed via LUNA_SESSION. It does not expose a CDP port, arbitrary JavaScript execution, a filesystem tool, a cookie tool or access to personal tabs. The token grants access to the agent window. Keep it private. Screenshots, page text and URLs can expose information. Allowed top-level origins do not constrain every third-party request made by a website. Do not rely on this as an OS network sandbox. Untrusted pages may contain prompt injection. Do not grant unrelated local tools or secrets to agents handling untrusted pages.

| Mode | Tools |
| --- | --- |
| Lite | navigate, text, links, find |
| Desktop | tabs, navigate, open_tab, select_tab, close_tab, back, forward, reload, text, snapshot, links, find, wait_for, scroll, screenshot |
| Desktop with interaction | Desktop tools plus click, fill |

Use snapshot before click or fill, and again after navigation or a page update. References point to visible controls in the current top-level document. Frames and shadow DOM are not traversed. Password fields and file inputs are excluded. Test with non-sensitive data.

MCP supports initialize, ping, tools/list, tools/call, resources/list, resources/read for luna://session, resources/templates/list, prompts/list and prompts/get for review_page. The transport is stdio. No remote HTTP endpoint, sampling, external authentication flow or cloud relay is provided.

## По-русски

Откройте **MCP** в окне выбора профиля. Укажите имя агента и разрешённые HTTPS-сайты. По умолчанию агент читает страницы и управляет своими вкладками. Для кликов и ввода нужен отдельный переключатель. Скопируйте конфигурацию TOML для Codex или JSON для Claude в локальные настройки клиента. В ней есть временный секрет. Не публикуйте его и не вставляйте в чат. Для каждого агента создайте отдельное окно. Ваш личный профиль остаётся независимым.

Проверка из исходников с Python SDK 1.29.0 и собранным бинарным файлом

```sh
python tests/mcp_sdk.py target/release/luna-mcp --live
```

Без параметра --live тест не загружает example.com.

## Client configuration examples

Static mode with Codex in ~/.codex/config.toml

```toml
[mcp_servers.luna_docs]
command = "/absolute/path/luna-mcp"
args = ["--origin", "https://example.com"]
```

Static mode with Claude Desktop

```json
{
  "mcpServers": {
    "luna_docs": {
      "command": "/absolute/path/luna-mcp",
      "args": ["--origin", "https://example.com"]
    }
  }
}
```

For interactive control, use the configuration generated by Luna instead. Do not mix --origin and LUNA_SESSION.

## Local client checks

With the Codex CLI installed, run `python3 tests/codex_inventory.py /absolute/path/to/luna-mcp` to check static tool discovery. The script runs the Codex app-server under a temporary home and calls the inventory API. It does not submit a model turn or use a personal login.

For interactive discovery on Linux, build both Rust executables into the same folder and install Playwright. Run from a development checkout with a display and set ELECTRON to your Electron executable and LUNA_CORE to the Rust luna binary. Use Python 3.10 or newer.

```sh
LUNA_CODEX_TEST=1 node --test tests/profiles.cjs
```

With codex-cli 0.172.0-alpha.2 this reported 17 tools for the editor and 15 for the viewer. The integration test then exercises the tools through local JSON-RPC clients against fixture pages. It checks cross-profile access, pause, disconnect, restoration of 50 tabs and preservation of an unsent search draft. It does not run Claude or test a live website account.

### Claude Code

With the Claude Code CLI available, set CLAUDE_CLI to the absolute path to the executable or the cli.js entry point. With this variable set, the same profiles.cjs test runs Claude Code's MCP connection check with both configurations produced by Luna. The test passes credentials by pipe to a temporary home. No credentials are placed in command arguments. To test static mode, run `python3 tests/claude_inventory.py /absolute/path/to/luna-mcp`. Tested with Claude Code 2.1.50 on Linux. Connection checks do not test model-driven actions or Claude Desktop.
