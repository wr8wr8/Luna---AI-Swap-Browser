> [Luna 0.4 Portable · embedded browser archive](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v0.4.0-beta.1)

## Luna 0.9.0 Intelligence • Embedded browser beta

**Windows x64 · Intel Mac · Apple Silicon · Portable**

Open each profile in a Luna window with its own address bar, tabs, bookmarks and search. Rust manages local settings and ZIP imports. Electron embeds Chromium without a separate Chromium browser window. No installer or automatic updater.

**Русский**

1. Распакуйте весь ZIP в отдельную папку с правом записи. На Mac переместите распакованную папку в «Документы». Запустите Luna. Оставьте старую папку Data на месте. Эта бета использует отдельное хранилище, без импорта аккаунтов и паролей 0.3.
2. Откройте «···» на карточке → «Сеть и приватность». Введите адрес прокси вида `http://host:port`, `https://host:port` или `socks5://host:port`. Только без авторизации. Пустое поле использует системную сеть. Сохраните изменения и заново откройте профиль.
3. Для временного сеанса включите «Не сохранять сеанс после закрытия». Расширения ZIP не загружаются. Настройки и скачанные файлы остаются. Адрес прокси сохраняется в Data/settings.json. Прокси действует на веб-запросы профиля, не на весь компьютер.
4. Ctrl / ⌘ + T, W, Shift + T, L, K, D и F управляют вкладками, адресной строкой, поиском, закладками и поиском на странице.

**简体中文**

请解压到独立的可写目录。每个配置文件都有独立的窗口、标签页和网络设置。点击配置文件的「···」，在网络与隐私设置中输入无需身份验证的 HTTP、HTTPS 或 SOCKS5 代理地址。保存后重新打开配置文件。此测试版不迁移旧版密码或会话。

### Limitations / Ограничения

- Experimental, not notarized. macOS Gatekeeper, Keychain and Windows may still prompt. Do not disable OS security.
- Нет подписанного Apple Developer ID и нотариализации. Система может запросить подтверждение или заблокировать загрузку. Пароли в этой версии не сохраняются. Используйте тестовые аккаунты.
- Partial Manifest V3 support. Vault stores manually added passwords only. No Chrome Web Store installation or guaranteed anonymity. GPT reading depends on the signed-in page. Interface language is Russian.
- [Classic Chromium builds](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v0.3.1)

![Luna embedded tabs](docs/Luna04.png)

![Network settings with a local test proxy](docs/network04.png)

### Development

The embedded preview uses the Rust executable for profile storage, proxy validation and ZIP extraction. Electron 42 provides Chromium WebContentsView sessions and the embedded browser UI. The UI is local. The classic launcher and its full Chromium extension support remain available on main.

Use Rust 1.90+, Node 24 and Electron 42.11.18. For development on macOS and Linux run

```sh
cargo build --release --locked
cargo test --release --locked
node --test test.cjs
npx --yes electron@42.11.18 desktop
```

On Windows set LUNA_CORE to the absolute path of target/release/luna.exe before launching. The release packaging steps are in [.github/workflows/embedded.yml](.github/workflows/embedded.yml). The older package.py and classic workflows are not used in this build.

Only use test accounts. The default profile can store cookies. The optional temporary mode uses a new memory partition on every launch. The browser still stores settings and downloaded files. The tracker list covers twelve domains. Blocking third-party cookie headers uses hostname comparison and can affect sign-in. WebRTC restrictions are not an anonymity guarantee.
