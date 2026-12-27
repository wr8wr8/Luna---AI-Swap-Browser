<p align="center"><img src="docs/luna.svg" width="72" alt="Luna"></p>

# Luna · 1.0 beta

[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · [Releases](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases)

Профили для вас и ИИ-агентов

## Скачать portable ZIP

| Platform | Luna | Luna Lite | MCP |
| --- | --- | --- | --- |
| <img src="docs/mac.svg" width="15"> macOS Apple Silicon | [Chromium](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/Luna-v1.0.0-beta.5-Portable-mac-arm64.zip) | [Lite](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/LunaLite-v1.0.0-beta.5-mac-arm64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/LunaMCP-v1.0.0-beta.5-mac-arm64.zip) |
| <img src="docs/mac.svg" width="15"> macOS Intel | [Chromium](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/Luna-v1.0.0-beta.5-Portable-mac-x64.zip) | [Lite](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/LunaLite-v1.0.0-beta.5-mac-x64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/LunaMCP-v1.0.0-beta.5-mac-x64.zip) |
| <img src="docs/windows.svg" width="15"> Windows x64 | [Chromium](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/Luna-v1.0.0-beta.5-Portable-windows-x64.zip) | [Lite](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/LunaLite-v1.0.0-beta.5-windows-x64.zip) | [stdio](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v1.0.0-beta.5/LunaMCP-v1.0.0-beta.5-windows-x64.zip) |

![Luna profiles](docs/Luna-home.png)

**Luna** — браузер на Chromium с профилями, планетами, шкалами GPT, разделённым окном, рабочими пространствами, локальными паролями и отдельным режимом для агентов. В полном архиве уже есть сервер MCP.

**Luna Lite** — отдельное приложение для чтения текста и ссылок с HTTPS-страниц. Работает без JavaScript, cookies, расширений и авторизации. **Luna MCP** работает самостоятельно со статическими страницами или в отдельном интерактивном профиле Luna. [Инструкция для Codex и Claude](docs/MCP.md)

### Начало работы

1. Распакуйте весь ZIP в отдельную папку с правом записи. Не отделяйте приложение от luna-mcp. Перед обновлением полностью закройте Luna и сохраните резервную копию Data.
2. Выберите профиль. В настройках профиля доступны прокси и фильтры. Настройки оформления применятся после перезапуска профиля.
3. Для подключения GPT включите проверку, откройте профиль и войдите в ChatGPT. Источник — страница chatgpt.com/codex/settings/usage. Шкалы относятся только к показаниям этой страницы. Пока значений нет, видны прочерки.
4. Для агента откройте MCP и укажите разрешённые HTTPS-сайты. По умолчанию клики и ввод запрещены. Не показывайте агенту конфиденциальные данные.
5. Мастер-пароль в разделе «Локальные данные» шифрует настройки и записи Luna. Cookies, хранилища сайтов и скачанные файлы в него не входят. Сделайте копию перед включением. Пароль нельзя сбросить.

Это бета. Нет нотариального заверения Apple и цифровой подписи Windows. ОС может заблокировать запуск. Полная версия превышает 100 МБ ОЗУ. [Измерения и методика](docs/performance.ru.md) · [Предыдущая версия](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v0.4.0-beta.1)

![Agent profiles](docs/Luna-agents.png)

## Обновления из GitHub

В полной Luna нажмите на колокольчик рядом с настройками. Автоматическую проверку можно включить при первом запуске или позже в разделе «Обновления». Можно проверять вручную, получать уведомления о бета-версиях, отложить уведомление на сутки или пропустить релиз. Проверка обращается к GitHub через системную сеть вне прокси профиля. При выгруженной панели она приостанавливается.

Luna загружает ZIP для вашей системы в отдельную папку в «Загрузках» и сверяет размер и SHA-256 с GitHub. Это проверка целостности, она не удостоверяет личность издателя. Закройте Luna, сделайте резервную копию Data и распакуйте ZIP в новую папку. Для переноса профилей скопируйте туда Data. Обновление не заменяет файлы работающего браузера. Из beta 4 и более ранних версий обновитесь вручную.

![Пример уведомления о новой версии](docs/Luna-notification.png)
