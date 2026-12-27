<p align="center"><img src="docs/luna.svg" width="72" alt="Luna"></p>

# Luna · 1.0 beta

[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · [Releases](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases)

Portable workspaces for people and AI agents

## Download the ZIP for your platform

| Platform | Luna | Luna Lite | MCP |
| --- | --- | --- | --- |
| <img src="docs/mac.svg" width="15"> macOS Apple Silicon | [Chromium](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/Luna-v1.0.0-beta.6-Portable-mac-arm64.zip) | [Lite](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/LunaLite-v1.0.0-beta.6-mac-arm64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/LunaMCP-v1.0.0-beta.6-mac-arm64.zip) |
| <img src="docs/mac.svg" width="15"> macOS Intel | [Chromium](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/Luna-v1.0.0-beta.6-Portable-mac-x64.zip) | [Lite](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/LunaLite-v1.0.0-beta.6-mac-x64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/LunaMCP-v1.0.0-beta.6-mac-x64.zip) |
| <img src="docs/windows.svg" width="15"> Windows x64 | [Chromium](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/Luna-v1.0.0-beta.6-Portable-windows-x64.zip) | [Lite](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/LunaLite-v1.0.0-beta.6-windows-x64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/LunaMCP-v1.0.0-beta.6-windows-x64.zip) |

![Luna profiles](docs/Luna-home.png)

**Luna** runs Chromium in isolated profile windows with planet avatars, optional usage meters, workspaces, split view and a local vault. Run a second, temporary profile for an MCP client while keeping your own tabs separate. The full package includes the MCP executable.

**Luna Lite** is a native text reader for static HTTPS documents. No JavaScript, cookies, extensions or account login. **Luna MCP** runs without a window in static mode or connects to an agent window granted by Luna. See the [MCP guide](docs/MCP.md) for client setup.

### Start

Extract the entire archive to a writable folder. Keep the companion executable beside the app. Before upgrading, close Luna and back up the entire Data folder. Do not copy data between active instances. The optional master password protects Luna metadata, not Chromium site storage or downloaded files. Keep a backup before enabling it. Losing your master password can prevent access to protected data.

This is a pre-release. macOS packages use ad hoc signing without notarization. Windows builds are unsigned. The OS may block launch. The full browser uses significantly more than 100 MB. The Lite and MCP builds have different capabilities. [Memory measurements](docs/performance.ru.md)

### Build and test

Rust 1.90+, Node 24, Electron 42.11.18. Portable packaging and smoke tests are in [GitHub Actions](.github/workflows/interface.yml).

```sh
cargo build --release --locked
cargo test --release --locked
node --test test.cjs
npx --yes electron@42.11.18 desktop
```

[Older embedded browser preview](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v0.4.0-beta.1)

![Agent profiles](docs/Luna-agents.png)

## GitHub updates

In the full desktop app, click the bell to check manually or opt into daily checks while the picker is available. You can include beta versions, snooze or skip a release. GitHub requests use the system network outside profile proxies. Luna saves the matching portable ZIP under Downloads and checks its size and SHA-256 against GitHub metadata. This verifies integrity, not publisher identity. Quit Luna, back up Data, extract into a fresh folder and copy Data to it. Beta 4 and earlier require a manual upgrade.

![Example update notification](docs/Luna-notification.png)
