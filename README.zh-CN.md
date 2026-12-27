<p align="center"><img src="docs/luna.svg" width="68" alt="Luna"></p>
<h1 align="center">Luna Browser</h1>
<p align="center"><strong>适用于 macOS 和 Windows 的 AI 浏览器与多账号管理工具</strong></p>
<p align="center"><a href="README.md">English</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a></p>

你可以在工作窗口写报告，同时让 Claude Code 或 Codex 在单独的窗口查阅文档。**Luna Browser** 为每个配置文件隔离标签页、Cookie 和网站存储。你可以指定智能体允许访问的网站，并决定是否开放编辑权限。

## 下载 Luna Browser · [1.0 beta 7](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v1.0.0-beta.7)

| 平台 | macOS DMG | Portable ZIP | MCP |
| --- | --- | --- | --- |
| <img src="docs/mac.svg" width="15"> macOS Apple Silicon | [DMG](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/Luna-v1.0.0-beta.7-mac-arm64.dmg) | [ZIP](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/Luna-v1.0.0-beta.7-Portable-mac-arm64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/LunaMCP-v1.0.0-beta.7-mac-arm64.zip) |
| <img src="docs/mac.svg" width="15"> macOS Intel | [DMG](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/Luna-v1.0.0-beta.7-mac-x64.dmg) | [ZIP](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/Luna-v1.0.0-beta.7-Portable-mac-x64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/LunaMCP-v1.0.0-beta.7-mac-x64.zip) |
| <img src="docs/windows.svg" width="15"> Windows x64 | — | [ZIP](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/Luna-v1.0.0-beta.7-Portable-windows-x64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/LunaMCP-v1.0.0-beta.7-windows-x64.zip) |

[SHA-256](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/SHA256SUMS.txt) · [GitHub Releases](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases) · [MCP](docs/MCP.md) · [GitHub Actions](https://github.com/wr8wr8/Luna---AI-Swap-Browser/actions)

**Mac** · 打开 DMG，将 Luna 拖入“应用程序”。已内置 MCP。配置文件保存在 `~/Library/Application Support/Luna/Data`。从便携版迁移时，请先退出应用并备份旧的 Data 文件夹。在首次启动前将其复制到此位置，请勿覆盖已有数据。

**Windows 和 Mac 便携版** · 将 ZIP 完整解压到可写目录，保留配套的 MCP 程序。

> macOS 版本仅有临时签名，未经 Apple 公证。Windows 版本未签名。操作系统可能阻止启动。

![Luna 的行星头像、剩余额度和重置时间](docs/Luna-home.png)
*图中账号和额度均为演示数据。*

点击列表中的配置文件即可在同一窗口中打开。通过地址栏旁的行星切换账号，标签页会保留。使用 ⌘L 或 Ctrl+L 输入地址。建议来自本地数据。

![Luna Browser](docs/Luna-browser.png)

## 每个账号都有自己的工作空间

- **多账号管理。** 为每个配置文件设置名称、行星头像和独立代理，同时登录同一服务的个人账号和工作账号。
- **GPT Hub。** 在卡片上查看五小时和每周剩余额度、重置倒计时及上次检查时间。数据取决于账号的 [Codex 用量页面](https://chatgpt.com/codex/settings/usage)，无法覆盖所有 ChatGPT 模型。解析器使用本地示例页面测试。
- **标签页。** 分屏对照两份文档，恢复会话后按需加载标签页。

## 通过 MCP 连接 Codex 或 Claude Code

1. 打开 **MCP**，为智能体创建临时配置文件。
2. 指定任务所需的 HTTPS 站点。编辑权限默认关闭。
3. 将生成的配置添加到客户端。请妥善保管会话密钥。可以随时暂停或撤销访问权限。

[客户端设置和权限说明 →](docs/MCP.md)

## 隐私与浏览器指纹

可以为每个配置文件设置代理、拦截已知第三方跟踪器并清除链接中的营销参数。网站仍可能通过登录信息或浏览器指纹关联会话。设备预设无法保证匿名。主密码保护 Luna 的管理数据，不覆盖 Chromium 网站存储或下载文件。

## 版本对比

| 版本 | 适用场景 | 限制 |
| --- | --- | --- |
| **Luna** | 标签页、扩展、多账号及交互式智能体 | [内存占用](docs/performance.ru.md) 超过 100 MB |
| **MCP** | 为 AI 客户端提供 Rust stdio 服务 | 交互模式需要 Luna 窗口 |

## GitHub 更新

点击铃铛手动检查，也可以在配置文件面板打开时启用每日检查。支持测试版、稍后提醒和跳过版本。更新请求使用系统网络，不经过配置文件代理。

Luna 根据 GitHub 元数据校验大小和 SHA-256。请先退出应用。DMG 用户可将新版本拖入“应用程序”。便携版用户请备份 `Data`，解压到新目录并复制 `Data`。

<details><summary>新标签页和更新通知示例</summary>

![新标签页](docs/Luna-newtab.png)
![通知示例](docs/Luna-notification.png)

</details>

<details>
<summary>从源码构建及测试</summary>

Rust 1.90+ · Node.js 24 · Electron 42.11.18

```sh
cargo build --release --locked
cargo test --release --locked
node --test test.cjs tests/agent.cjs
npx --yes electron@42.11.18 desktop
```

[CI](.github/workflows/interface.yml) · [MCP tests](docs/MCP.md) · [Performance · RU](docs/performance.ru.md)

</details>
