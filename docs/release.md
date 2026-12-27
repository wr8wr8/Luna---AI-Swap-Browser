## Luna 1.0 beta 2

Idle new tabs release their renderer in the background. Draft search queries, pinned tabs, open widget editors and tabs with navigation history are kept alive. This applies to personal windows. Chromium system translations bundled in this portable build cover English, Russian and Chinese. Other system messages may fall back to English.

Пустые стартовые страницы в фоне освобождают память. Вкладки с текстом в поиске, открытым редактором виджетов и историей переходов остаются в памяти, как и закреплённые вкладки. В архив входят системные переводы Chromium на русский, английский и китайский. Для других языков возможен переход на английский.

| Choose | Package | Capabilities |
| --- | --- | --- |
| Full desktop | Luna-…-Portable | Chromium, isolated profiles, GPT meters, extensions, optional vault, agent windows and MCP executable |
| Native reader | LunaLite-… | Text and links from static HTTPS pages without JavaScript or web login |
| Agent CLI | LunaMCP-… | Rust MCP server over stdio, static mode or connection to a dedicated desktop window |

Choose mac-arm64 for Apple Silicon, mac-x64 for Intel Mac or windows-x64 for Windows. Unpack to a writable directory and keep the companion executable beside the full app. Close Luna before backing up Data. Back up before enabling master protection. No automatic migration to older versions. The full desktop exceeds 100 MB RAM.

[Agent setup](https://github.com/wr8wr8/Luna---AI-Swap-Browser/blob/v1.0.0-beta.2/docs/MCP.md) · [Measurements](https://github.com/wr8wr8/Luna---AI-Swap-Browser/blob/v1.0.0-beta.2/docs/performance.ru.md)

**Русский**

Для обычной работы и отдельного окна для ИИ скачайте Luna Portable. Откройте MCP, укажите сайты и скопируйте конфигурацию в клиент. Секрет сеанса нельзя публиковать. Luna Lite — отдельный режим чтения. Luna MCP без окон читает статические страницы. Данные GPT ограничены показаниями chatgpt.com/codex/settings/usage. Шифрование Luna не охватывает хранилища сайтов и скачанные файлы.

**简体中文**

完整浏览器包含独立的智能体窗口和 MCP 程序。Lite 是原生静态阅读器，不支持 JavaScript 或网页登录。升级前请先备份 Data。不要公开会话密钥。

**Security** · Experimental. Windows builds unsigned. macOS ad hoc signed, not notarized. The OS may block launch. No guarantee of anonymity. Do not share the Data folder or MCP session credentials. Avoid sensitive accounts in agent profiles. Web integration tested against local fixtures, not a live GPT account. Apple Silicon binaries cross-compiled and checked on Intel.
