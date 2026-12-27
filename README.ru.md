<p align="center"><img src="docs/luna.svg" width="68" alt="Luna"></p>
<h1 align="center">Luna Browser</h1>
<p align="center"><strong>Браузер для работы с ИИ и менеджер аккаунтов</strong></p>
<p align="center"><a href="README.md">English</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a></p>

Пока вы пишете отчёт в рабочем профиле, Claude Code или Codex может изучать документацию в соседнем окне. **Luna Browser** разделяет вкладки, cookies и данные сайтов. Вы выбираете, какие сайты открыть агенту и что ему разрешить.

## Скачать ZIP · [1.0 beta 6](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v1.0.0-beta.6)

| Платформа | Luna | Luna Lite | MCP |
| --- | --- | --- | --- |
| <img src="docs/mac.svg" width="15"> macOS Apple Silicon | [Chromium](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/Luna-v1.0.0-beta.6-Portable-mac-arm64.zip) | [Lite](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/LunaLite-v1.0.0-beta.6-mac-arm64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/LunaMCP-v1.0.0-beta.6-mac-arm64.zip) |
| <img src="docs/mac.svg" width="15"> macOS Intel | [Chromium](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/Luna-v1.0.0-beta.6-Portable-mac-x64.zip) | [Lite](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/LunaLite-v1.0.0-beta.6-mac-x64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/LunaMCP-v1.0.0-beta.6-mac-x64.zip) |
| <img src="docs/windows.svg" width="15"> Windows x64 | [Chromium](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/Luna-v1.0.0-beta.6-Portable-windows-x64.zip) | [Lite](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/LunaLite-v1.0.0-beta.6-windows-x64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/LunaMCP-v1.0.0-beta.6-windows-x64.zip) |

[SHA-256](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.6/SHA256SUMS.txt) · [GitHub Releases](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases) · [MCP](docs/MCP.md) · [GitHub Actions](https://github.com/wr8wr8/Luna---AI-Swap-Browser/actions)

**Для повседневной работы выберите Chromium.** В него уже входит MCP. Распакуйте архив целиком в папку с правом записи. Оставьте `luna-mcp` рядом с приложением.

> Сборки для macOS имеют локальную подпись без нотарификации Apple. Сборки Windows не подписаны. Система может заблокировать запуск.

![Профили Luna с планетами, остатками и временем до сброса](docs/Luna-home.png)
*Демонстрационные аккаунты и значения лимитов.*

## Один профиль для каждого аккаунта

- **Менеджер профилей.** Задайте имя, выберите планету и назначьте прокси. Открывайте личный и рабочий аккаунты одного сервиса одновременно.
- **GPT Hub.** На карточке видны остаток на пять часов и неделю, время до сброса и момент последней проверки. Данные зависят от [страницы использования Codex](https://chatgpt.com/codex/settings/usage) в конкретном аккаунте. Это не общий счётчик всех моделей ChatGPT. Парсер проверен на тестовых страницах.
- **Вкладки.** Сравнивайте документы в разделённом окне. При восстановлении сессии страницы загружаются по мере открытия.

## Как подключить ИИ-агента через MCP

1. Откройте **MCP** и создайте временный профиль для задачи.
2. Укажите разрешённые HTTPS-сайты. По умолчанию редактирование отключено.
3. Подключите конфигурацию из Luna в Codex или Claude Code. Секрет сеанса храните локально. Доступ можно приостановить или отключить.

[Настройка клиентов и права доступа →](docs/MCP.md)

## Приватность и антидетект

Для каждого профиля можно задать прокси, ограничить сторонние трекеры и убрать рекламные метки из ссылок. Сайты всё ещё могут сопоставить сеансы по входу в аккаунт или цифровому отпечатку. Выбор устройства не гарантирует анонимность. Мастер-пароль защищает данные менеджера Luna. Хранилища сайтов Chromium и загрузки остаются за пределами этой защиты.

## Какую версию выбрать

| Версия | Задача | Ограничения |
| --- | --- | --- |
| **Luna** | Вкладки, расширения, аккаунты и окна агентов | [Расход памяти](docs/performance.ru.md) превышает 100 МБ |
| **Lite** | Чтение статических HTTPS-страниц | Без JavaScript, cookies и входа на сайты |
| **MCP** | Сервер на Rust для клиента ИИ | Для интерактивной работы нужно окно Luna |

## Обновления через GitHub

Нажмите колокольчик для разовой проверки или включите ежедневную проверку при открытой панели профилей. Для бета-версий включите соответствующий канал. Уведомление можно отложить или пропустить версию. Запрос идёт через системную сеть вне прокси профилей.

Luna сверяет размер и SHA-256 архива с данными GitHub. Закройте браузер, сделайте резервную копию `Data`, распакуйте ZIP в новую папку и перенесите туда копию `Data`. С beta 4 и более ранних версий скачайте ZIP вручную.

<details><summary>Стартовая страница и пример уведомления</summary>

![Новая вкладка](docs/Luna-newtab.png)
![Пример обновления](docs/Luna-notification.png)

</details>

<details>
<summary>Сборка из исходников и тесты</summary>

Rust 1.90+ · Node.js 24 · Electron 42.11.18

```sh
cargo build --release --locked
cargo test --release --locked
node --test test.cjs tests/agent.cjs
npx --yes electron@42.11.18 desktop
```

[CI](.github/workflows/interface.yml) · [MCP tests](docs/MCP.md) · [Performance · RU](docs/performance.ru.md)

</details>
