<p align="center"><img src="docs/luna.svg" width="68" alt="Luna"></p>
<h1 align="center">Luna Browser</h1>
<p align="center"><strong>Браузер для работы с ИИ и менеджер аккаунтов</strong></p>
<p align="center"><a href="README.md">English</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a></p>

Пока вы пишете отчёт в рабочем профиле, Claude Code или Codex может изучать документацию в соседнем окне. **Luna Browser** разделяет вкладки, cookies и данные сайтов. Вы выбираете, какие сайты открыть агенту и что ему разрешить.

## Скачать Luna Browser · [1.0 beta 7](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v1.0.0-beta.7)

| Платформа | macOS DMG | Portable ZIP | MCP |
| --- | --- | --- | --- |
| <img src="docs/mac.svg" width="15"> macOS Apple Silicon | [DMG](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/Luna-v1.0.0-beta.7-mac-arm64.dmg) | [ZIP](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/Luna-v1.0.0-beta.7-Portable-mac-arm64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/LunaMCP-v1.0.0-beta.7-mac-arm64.zip) |
| <img src="docs/mac.svg" width="15"> macOS Intel | [DMG](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/Luna-v1.0.0-beta.7-mac-x64.dmg) | [ZIP](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/Luna-v1.0.0-beta.7-Portable-mac-x64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/LunaMCP-v1.0.0-beta.7-mac-x64.zip) |
| <img src="docs/windows.svg" width="15"> Windows x64 | — | [ZIP](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/Luna-v1.0.0-beta.7-Portable-windows-x64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/LunaMCP-v1.0.0-beta.7-windows-x64.zip) |

[SHA-256](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.7/SHA256SUMS.txt) · [GitHub Releases](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases) · [MCP](docs/MCP.md) · [GitHub Actions](https://github.com/wr8wr8/Luna---AI-Swap-Browser/actions)

**Mac** · Откройте DMG и перетащите Luna в «Программы». MCP уже внутри. Профили хранятся в `~/Library/Application Support/Luna/Data`. Для переноса из portable закройте обе версии и сделайте резервную копию. До первого запуска скопируйте старую папку Data в `~/Library/Application Support/Luna/`. Не заменяйте существующие данные.

**Windows и portable для Mac** · Распакуйте ZIP целиком в папку с правом записи. Оставьте программу MCP рядом с Luna.

> Сборки для macOS имеют локальную подпись без нотарификации Apple. Сборки Windows не подписаны. Система может заблокировать запуск.

![Профили Luna с планетами, остатками и временем до сброса](docs/Luna-home.png)
*Демонстрационные аккаунты и значения лимитов.*

Нажмите на строку профиля, чтобы открыть его в том же окне. Планета справа от адреса возвращает к списку без потери вкладок. Нажмите ⌘L или Ctrl+L для ввода адреса. Подсказки работают локально.

![Luna Browser](docs/Luna-browser.png)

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
| **MCP** | Сервер на Rust для клиента ИИ | Для интерактивной работы нужно окно Luna |

## Обновления через GitHub

Нажмите колокольчик для разовой проверки или включите ежедневную проверку при открытой панели профилей. Для бета-версий включите соответствующий канал. Уведомление можно отложить или пропустить версию. Запрос идёт через системную сеть вне прокси профилей.

Luna сверяет размер и SHA-256 файла с GitHub. Закройте браузер. Для установки из DMG перетащите новую версию в «Программы». Для portable сделайте резервную копию `Data`, распакуйте ZIP в новую папку и перенесите туда копию `Data`.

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
