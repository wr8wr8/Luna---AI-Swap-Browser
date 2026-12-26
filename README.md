<div align="center">
<img src="docs/luna.svg" width="84" alt="Luna">

# Luna · AI Swap Browser

[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md)

![Portable](https://img.shields.io/badge/Portable-v0.3.0-afa2ff?style=flat-square) ![Rust](https://img.shields.io/badge/Rust-1.90-d99674?style=flat-square&logo=rust) ![Chromium](https://img.shields.io/badge/Chromium-162-5389dc?style=flat-square&logo=googlechrome&logoColor=white)

Keep work, personal and test accounts signed in side by side. Luna launches each Chromium profile in a separate window with its own cookies, history and extensions.
</div>

> [**Luna 0.4 Portable** · Try the embedded browser beta · Per-profile proxies and private sessions](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v0.4.0-beta.1)

## Downloads

| Platform | Processor | Portable build |
|---|---|---|
| ![](https://github.com/wr8wr8/Luna---AI-Swap-Browser/raw/main/docs/windows.svg) Windows | Intel / AMD · x64 | [Download ZIP · 342 MiB](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v0.3.0/Luna-0.3-Portable-windows-x64.zip) |
| ![](https://github.com/wr8wr8/Luna---AI-Swap-Browser/raw/main/docs/mac.svg) macOS | Apple Silicon · ARM64 | [Download ZIP · 170 MiB](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v0.3.1/Luna-0.3.1-Portable-mac-arm64.zip) |
| ![](https://github.com/wr8wr8/Luna---AI-Swap-Browser/raw/main/docs/mac.svg) macOS | Intel · x64 | [Download ZIP · 199 MiB](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v0.3.0/Luna-0.3-Portable-mac-intel.zip) |

[Apple Silicon · 0.3.1](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v0.3.1) · [SHA-256 (0.3.0)](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v0.3.0/SHA256SUMS.txt) · [v0.3.0](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v0.3.0)

> Experimental builds without trusted signing or automatic updates. Use test accounts. Apple Silicon 0.3.1 passed a macOS 15 launch test. Gatekeeper may still block downloads.

Extract the entire archive into a writable folder. Open **Luna.exe** or **Luna.app**. Choose a profile, then press **Ctrl / ⌘ + K** in the launcher to find a tab or search the web.

![Luna](docs/01-home.png)

## What Luna adds

| Task | Standard Chromium | Luna |
| --- | --- | --- |
| Switch accounts | Choose a browser profile | Search profiles and open tabs in one place |
| Set up extensions | Install per profile | Pick a default set of trusted Manifest V3 ZIPs for new profiles |
| Check Codex usage | Open the usage page | Optional remaining percentages and reset times on profile cards |
| Move profiles | User data in the OS profile | Data folder beside the app |

| New tab | Settings |
|---|---|
| ![Luna](docs/Luna-newtab.png) | ![Luna](docs/Luna-settings.png) |

## Privacy and portability

Close all windows before moving the folder. Never publish **Data/**. Passwords and cookies may be tied to the OS account. Profiles separate site sessions but anyone with access to the launcher can open them.

The bundled extension powers the new tab, tab search, sleeping tabs and optional Codex checks. It has broad site access. When enabled, checks read the visible [Codex usage page](https://chatgpt.com/codex/settings/usage) every five minutes while the profile is open. Live account parsing remains unverified.

## Build and test

Use Rust 1.90 and Node.js 22+. Set `LUNA_ENGINE` to an absolute Chromium executable path before running.

```sh
cargo test --release --locked
node --test test.cjs
cargo run --release --locked
```

[Руководство на русском](docs/guide.ru.md) · [Chromium](CHROMIUM-LICENSE.txt) · [Manrope](ui/font-license.txt) · [Lucide](ui/icons-license.txt)
