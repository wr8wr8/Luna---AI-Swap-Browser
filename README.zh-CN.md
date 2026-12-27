<p align="center"><img src="docs/luna.svg" width="72" alt="Luna"></p>

# Luna · 1.0 beta

[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · [Releases](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases)

面向用户和 AI 智能体的独立浏览器配置

## 下载便携 ZIP

| Platform | Luna | Luna Lite | MCP |
| --- | --- | --- | --- |
| <img src="docs/mac.svg" width="15"> macOS Apple Silicon | [Chromium](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/Luna-v1.0.0-beta.5-Portable-mac-arm64.zip) | [Lite](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/LunaLite-v1.0.0-beta.5-mac-arm64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/LunaMCP-v1.0.0-beta.5-mac-arm64.zip) |
| <img src="docs/mac.svg" width="15"> macOS Intel | [Chromium](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/Luna-v1.0.0-beta.5-Portable-mac-x64.zip) | [Lite](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/LunaLite-v1.0.0-beta.5-mac-x64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/LunaMCP-v1.0.0-beta.5-mac-x64.zip) |
| <img src="docs/windows.svg" width="15"> Windows x64 | [Chromium](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/Luna-v1.0.0-beta.5-Portable-windows-x64.zip) | [Lite](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/LunaLite-v1.0.0-beta.5-windows-x64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/LunaMCP-v1.0.0-beta.5-windows-x64.zip) |

![Luna profiles](docs/Luna-home.png)

**Luna** 使用内置 Chromium，支持独立配置、分屏、标签组、密码库、行星头像和可选的 GPT 配额显示。完整压缩包包含 MCP 程序。GPT 配额读取自 chatgpt.com/codex/settings/usage，并不代表所有聊天模型的可用额度。

**Luna Lite** 只读取静态 HTTPS 文档中的文本和链接，不支持 JavaScript、登录、Cookie 或扩展。**Luna MCP** 可以独立读取静态页面，也可以连接到由用户授权的独立临时窗口。[MCP 配置](docs/MCP.md)

将整个压缩包解压至可写目录。升级前请完全退出并备份 Data。主密码只保护 Luna 本地元数据。浏览器网站数据和下载文件不在加密范围内。请妥善保管主密码。

这是测试版。macOS 使用临时签名，未公证。Windows 版本未签名，系统可能阻止运行。完整版内存使用超过 100 MB。[旧版](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v0.4.0-beta.1)

![Agent profiles](docs/Luna-agents.png)

## GitHub 更新

在完整桌面版中点击铃铛，可手动检查或开启每日检查。支持测试版、稍后提醒和跳过版本。检查通过系统网络访问 GitHub，不使用个人资料代理。下载后会根据 GitHub 元数据验证 ZIP 大小和 SHA-256。请退出 Luna，备份 Data，将 ZIP 解压到新目录并复制 Data。Beta 4 及更早版本需要手动升级。

![更新通知示例](docs/Luna-notification.png)
