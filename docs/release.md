## Luna Browser · 1.0 beta 6

**Dark glass** · A quieter profile picker, browser toolbar and new tab. Planet avatars, GPT usage and reset times stay visible.

**Тёмное стекло** · Обновили выбор профиля, панель вкладок и стартовую страницу. Сохранили планеты, остатки GPT и время до сброса.

**深色玻璃界面** · 重新设计了个人资料选择器、工具栏和新标签页，保留行星头像、GPT 剩余额度和重置时间。

**GitHub updates** · Open the bell or Settings → Updates in the full browser. Opt in to daily checks or check manually. Download the matching ZIP and verify SHA-256 before unpacking. There is no automatic replacement or restart. The request uses the system network outside any profile proxy. Beta 4 and earlier require a manual upgrade.

**Обновления GitHub** · В полной Luna нажмите колокольчик или откройте «Настройки → Обновления». Можно включить ежедневную проверку, выбрать канал, отложить уведомление или пропустить версию. Luna скачивает ZIP по запросу и сверяет SHA-256 с GitHub. Затем закройте приложение, сохраните копию Data и распакуйте архив в новую папку. Автозамены приложения нет. Из beta 4 и более ранних версий обновитесь вручную. Панель профилей и GPT Hub загружают данные по мере прокрутки. Кэш превью ограничен.

**GitHub 更新** · 在完整版中点击铃铛或打开更新设置。可手动检查或开启每日检查。下载后会验证 SHA-256。请备份 Data 并手动解压到新目录。更新请求使用系统网络。

| Choose | Package | Capabilities |
| --- | --- | --- |
| Full desktop | Luna-…-Portable | Chromium, isolated profiles, GPT meters, extensions, optional vault, agent windows and MCP executable |
| Native reader | LunaLite-… | Text and links from static HTTPS pages without JavaScript or web login |
| Agent CLI | LunaMCP-… | Rust MCP server over stdio, static mode or connection to a dedicated desktop window |

Choose mac-arm64 for Apple Silicon, mac-x64 for Intel Mac or windows-x64 for Windows. Unpack to a writable directory and keep the companion executable beside the full app. Close Luna before backing up Data. Back up before enabling master protection. No automatic migration to older versions. The full desktop exceeds 100 MB RAM.

[Agent setup](https://github.com/wr8wr8/Luna---AI-Swap-Browser/blob/v1.0.0-beta.6/docs/MCP.md) · [Measurements](https://github.com/wr8wr8/Luna---AI-Swap-Browser/blob/v1.0.0-beta.6/docs/performance.ru.md)

**Русский**

Для обычной работы и отдельного окна для ИИ скачайте Luna Portable. Откройте MCP, укажите сайты и скопируйте конфигурацию в клиент. Секрет сеанса нельзя публиковать. Luna Lite — отдельный режим чтения. Luna MCP без окон читает статические страницы. Данные GPT ограничены показаниями chatgpt.com/codex/settings/usage. Шифрование Luna не охватывает хранилища сайтов и скачанные файлы.

**简体中文**

完整浏览器包含独立的智能体窗口和 MCP 程序。Lite 是原生静态阅读器，不支持 JavaScript 或网页登录。升级前请先备份 Data。不要公开会话密钥。

**Security** · Experimental. Windows builds unsigned. macOS ad hoc signed, not notarized. The OS may block launch. No guarantee of anonymity. Do not share the Data folder or MCP session credentials. Avoid sensitive accounts in agent profiles. Web integration tested against local fixtures, not a live GPT account. Apple Silicon binaries cross-compiled and checked on Intel.
