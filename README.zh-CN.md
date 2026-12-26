<div align="center">
<img src="docs/luna.svg" width="84" alt="Luna">

# Luna · AI Swap Browser

[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md)

![Portable](https://img.shields.io/badge/Portable-v0.3.0-afa2ff?style=flat-square) ![Rust](https://img.shields.io/badge/Rust-1.90-d99674?style=flat-square&logo=rust) ![Chromium](https://img.shields.io/badge/Chromium-162-5389dc?style=flat-square&logo=googlechrome&logoColor=white)

同时登录工作、个人和测试账号。Luna 为每个 Chromium 配置文件打开独立窗口，分别保存 Cookie、历史记录和扩展。
</div>

> [**Luna 0.4 Portable** · 试用内置浏览器测试版 · 独立代理与临时会话](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v0.4.0-beta.1)

## 下载

| 平台 | 处理器 | 便携版 |
|---|---|---|
| ![](https://github.com/wr8wr8/Luna---AI-Swap-Browser/raw/main/docs/windows.svg) Windows | Intel / AMD · x64 | [下载 ZIP · 342 MiB](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v0.3.0/Luna-0.3-Portable-windows-x64.zip) |
| ![](https://github.com/wr8wr8/Luna---AI-Swap-Browser/raw/main/docs/mac.svg) macOS | Apple Silicon · ARM64 | [下载 ZIP · 170 MiB](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v0.3.1/Luna-0.3.1-Portable-mac-arm64.zip) |
| ![](https://github.com/wr8wr8/Luna---AI-Swap-Browser/raw/main/docs/mac.svg) macOS | Intel · x64 | [下载 ZIP · 199 MiB](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v0.3.0/Luna-0.3-Portable-mac-intel.zip) |

[Apple Silicon · 0.3.1](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v0.3.1) · [SHA-256 (0.3.0)](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v0.3.0/SHA256SUMS.txt) · [v0.3.0](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v0.3.0)

> 实验版本尚无受信任的签名，也不会自动更新。请使用测试账号。Apple Silicon 版 0.3.1 已通过 macOS 15 启动测试。Gatekeeper 仍可能阻止下载的应用。

将整个压缩包解压到可写目录，打开 **Luna.exe** 或 **Luna.app** 并选择配置文件。在启动器中按 **Ctrl / ⌘ + K** 查找标签页或搜索网页。

![Luna](docs/01-home.png)

## Luna 的特色

| 任务 | 原生 Chromium | Luna |
| --- | --- | --- |
| 切换账号 | 选择浏览器配置文件 | 在同一处搜索配置文件和已打开的标签页 |
| 扩展 | 逐个配置文件安装 | 为新配置文件预选可信的 Manifest V3 扩展 ZIP 包 |
| 查看 Codex 用量 | 打开用量页面 | 可在配置文件卡片上查看剩余额度和重置时间 |
| 迁移 | 数据位于系统用户目录 | Data 文件夹与应用放在一起 |

| 新标签页 | 设置 |
|---|---|
| ![Luna](docs/Luna-newtab.png) | ![Luna](docs/Luna-settings.png) |

## 隐私和迁移

移动文件夹前请关闭所有窗口。切勿公开 **Data/**。密码和 Cookie 可能与系统账号绑定。配置文件可隔离网站会话，但任何能使用启动器的人都可以打开它们。

内置扩展负责新标签页、标签页搜索、休眠和可选的 Codex 用量检查，需要广泛的网站访问权限。启用后，只要配置文件处于打开状态，扩展就会每五分钟读取一次 [Codex 用量页面](https://chatgpt.com/codex/settings/usage)上的可见数据。尚未使用真实账号验证。

## 构建与测试

请使用 Rust 1.90 和 Node.js 22+。运行前将 `LUNA_ENGINE` 设置为 Chromium 可执行文件的绝对路径。

```sh
cargo test --release --locked
node --test test.cjs
cargo run --release --locked
```

[Руководство на русском](docs/guide.ru.md) · [Chromium](CHROMIUM-LICENSE.txt) · [Manrope](ui/font-license.txt) · [Lucide](ui/icons-license.txt)
