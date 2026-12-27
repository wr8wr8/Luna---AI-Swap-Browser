<p align="center"><img src="docs/luna.svg" width="68" alt="Luna"></p>
<h1 align="center">Luna Browser</h1>
<p align="center"><strong>An AI browser and account manager for macOS and Windows</strong></p>
<p align="center"><a href="README.md">English</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a></p>

Write a report in one profile while Claude Code or Codex reads documentation in another. **Luna Browser** keeps tabs, cookies and site storage separate. You decide which sites an agent can visit and whether it can edit.

## Download Luna Browser · [1.0 beta 7](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v1.0.0-beta.7)

| Platform | macOS DMG | Portable ZIP | MCP |
| --- | --- | --- | --- |
| <img src="docs/mac.svg" width="15"> macOS Apple Silicon | [DMG](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/Luna-v1.0.0-beta.7-mac-arm64.dmg) | [ZIP](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/Luna-v1.0.0-beta.7-Portable-mac-arm64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/LunaMCP-v1.0.0-beta.7-mac-arm64.zip) |
| <img src="docs/mac.svg" width="15"> macOS Intel | [DMG](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/Luna-v1.0.0-beta.7-mac-x64.dmg) | [ZIP](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/Luna-v1.0.0-beta.7-Portable-mac-x64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/LunaMCP-v1.0.0-beta.7-mac-x64.zip) |
| <img src="docs/windows.svg" width="15"> Windows x64 | — | [ZIP](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/Luna-v1.0.0-beta.7-Portable-windows-x64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/LunaMCP-v1.0.0-beta.7-windows-x64.zip) |

[SHA-256](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/SHA256SUMS.txt) · [GitHub Releases](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases) · [MCP](docs/MCP.md) · [GitHub Actions](https://github.com/wr8wr8/Luna---AI-Swap-Browser/actions)

**Mac** · Open the DMG and drag Luna into Applications. MCP is bundled. Installed profiles live in `~/Library/Application Support/Luna/Data`. To migrate from portable, quit both apps and back up the old Data folder. Copy it to this location before first launch. Never overwrite existing profiles.

**Windows and portable Mac** · Extract the entire ZIP into a writable folder and keep the companion program beside Luna.

> macOS builds are ad hoc signed without Apple notarization. Windows builds are unsigned. Your OS may block launch.

![Luna profiles with planet avatars, remaining usage and reset times](docs/Luna-home.png)
*Demo profiles and sample usage data.*

Click a row to open a profile in the same window. Click the planet next to the address bar to switch without losing your tabs. Press ⌘L or Ctrl+L to type an address. Suggestions use local sources.

![Luna Browser](docs/Luna-browser.png)

## One workspace for each account

- **Multi-account browsing.** Name each profile, pick a planet and assign a proxy. Stay signed in to work and personal accounts on the same service.
- **GPT Hub.** See five-hour and weekly balances, reset countdowns and the last check on each card. Availability depends on your [Codex usage page](https://chatgpt.com/codex/settings/usage). These figures do not cover every ChatGPT model. Parser tests use local fixtures.
- **Tabs.** Compare documents in split view. Restored tabs load as you open them.

## Connect Codex or Claude Code over MCP

1. Open **MCP** and start a temporary agent profile.
2. Allow the HTTPS origins needed for this task. Editing is off by default.
3. Add the generated configuration to your client. Keep session credentials private. Pause or revoke access from Luna at any time.

[Client setup and permissions →](docs/MCP.md)

## Privacy and anti-detect capabilities

Set a per-profile proxy, block known third-party trackers and strip campaign parameters from links. Sites may still correlate sessions through sign-ins or browser fingerprints. Device presets cannot guarantee anonymity. The optional master password protects Luna metadata. Chromium site storage and downloads are outside its scope.

## Choose a package

| Edition | Best for | Limits |
| --- | --- | --- |
| **Luna** | Tabs, extensions, accounts and interactive agents | [Memory use](docs/performance.ru.md) exceeds 100 MB |
| **MCP** | Rust stdio server for AI clients | Interactive sessions require a Luna window |

## GitHub updates

Use the bell to check once or opt in to daily checks while the profile picker is open. Include beta releases, snooze a notification or skip a version. Requests use the system network outside profile proxies.

Luna verifies size and SHA-256 against GitHub metadata. Quit before updating. For DMG installations, drag the new app into Applications. For portable ZIPs, back up `Data`, extract into a fresh folder and copy `Data` across.

<details><summary>New tab and sample release notification</summary>

![New tab](docs/Luna-newtab.png)
![Sample notification](docs/Luna-notification.png)

</details>

<details>
<summary>Build from source and run tests</summary>

Rust 1.90+ · Node.js 24 · Electron 42.11.18

```sh
cargo build --release --locked
cargo test --release --locked
node --test test.cjs tests/agent.cjs
npx --yes electron@42.11.18 desktop
```

[CI](.github/workflows/interface.yml) · [MCP tests](docs/MCP.md) · [Performance · RU](docs/performance.ru.md)

</details>
