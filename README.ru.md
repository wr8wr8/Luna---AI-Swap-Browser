<div align="center">
<img src="docs/luna.svg" width="84" alt="Luna">

# Luna · AI Swap Browser

[English](README.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md)

![Portable](https://img.shields.io/badge/Portable-v0.3.0-afa2ff?style=flat-square) ![Rust](https://img.shields.io/badge/Rust-1.90-d99674?style=flat-square&logo=rust) ![Chromium](https://img.shields.io/badge/Chromium-162-5389dc?style=flat-square&logo=googlechrome&logoColor=white)

Работайте с личным, рабочим и тестовым аккаунтами одновременно. Luna открывает каждый профиль Chromium в отдельном окне со своими cookies, историей и расширениями.
</div>

> [**Luna 0.4 Portable** · Бета встроенного браузера · Прокси и временные сеансы для каждого профиля](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v0.4.0-beta.1)

## Загрузки

| Система | Процессор | Портативная сборка |
|---|---|---|
| ![](https://github.com/wr8wr8/Luna---AI-Swap-Browser/raw/main/docs/windows.svg) Windows | Intel / AMD · x64 | [Скачать ZIP · 342 MiB](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v0.3.0/Luna-0.3-Portable-windows-x64.zip) |
| ![](https://github.com/wr8wr8/Luna---AI-Swap-Browser/raw/main/docs/mac.svg) macOS | Apple Silicon · ARM64 | [Скачать ZIP · 170 MiB](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v0.3.1/Luna-0.3.1-Portable-mac-arm64.zip) |
| ![](https://github.com/wr8wr8/Luna---AI-Swap-Browser/raw/main/docs/mac.svg) macOS | Intel · x64 | [Скачать ZIP · 199 MiB](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v0.3.0/Luna-0.3-Portable-mac-intel.zip) |

[Apple Silicon · 0.3.1](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v0.3.1) · [SHA-256 (0.3.0)](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/download/v0.3.0/SHA256SUMS.txt) · [v0.3.0](https://github.com/wr8wr8/Luna---AI-Swap-Browser/releases/tag/v0.3.0)

> Тестовые сборки без доверенной подписи и автообновления. Используйте тестовые аккаунты. Версия 0.3.1 для Apple Silicon прошла проверку запуска на macOS 15. Gatekeeper может заблокировать загрузку.

Распакуйте архив целиком в папку с правом записи. Запустите **Luna.exe** или **Luna.app**. Выберите профиль. В окне выбора нажмите **Ctrl / ⌘ + K**, чтобы найти вкладку или выполнить поиск в интернете.

![Luna](docs/01-home.png)

## Что добавляет Luna

| Задача | Обычный Chromium | Luna |
| --- | --- | --- |
| Смена аккаунта | Выбор профиля браузера | Единый поиск по профилям и вкладкам |
| Расширения | Установка в каждом профиле | Набор доверенных ZIP расширений Manifest V3 для новых профилей |
| Лимиты Codex | Просмотр на странице использования | Остатки и время сброса на карточках по желанию |
| Перенос | Данные в каталоге пользователя ОС | Папка Data рядом с приложением |

| Новая вкладка | Настройки |
|---|---|
| ![Luna](docs/Luna-newtab.png) | ![Luna](docs/Luna-settings.png) |

## Приватность и перенос

Перед переносом закройте все окна. Никогда не публикуйте **Data/**. Пароли и cookies могут быть привязаны к учётной записи ОС. Профили разделяют сеансы сайтов, но открыть их может любой с доступом к Luna.

Встроенное расширение отвечает за новую вкладку, поиск, выгрузку вкладок и проверку Codex. У него широкий доступ к сайтам. Если включить проверку, расширение читает [страницу Codex](https://chatgpt.com/codex/settings/usage) каждые пять минут, пока профиль открыт. Чтение данных реального аккаунта пока не проверено.

## Сборка и тесты

Нужны Rust 1.90 и Node.js 22+. Перед запуском укажите в `LUNA_ENGINE` абсолютный путь к исполняемому файлу Chromium.

```sh
cargo test --release --locked
node --test test.cjs
cargo run --release --locked
```

[Руководство на русском](docs/guide.ru.md) · [Chromium](CHROMIUM-LICENSE.txt) · [Manrope](ui/font-license.txt) · [Lucide](ui/icons-license.txt)
