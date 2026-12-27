# Luna Browser · 1.0 beta 7

**macOS** · Open the DMG and drag Luna into Applications. Apple Silicon uses arm64, Intel uses x64. macOS builds are ad hoc signed without notarization. Gatekeeper may block launch.

**Windows** · Extract the portable x64 ZIP before launching Luna.exe. This build is unsigned.

**Что изменилось**

- Нажмите на строку профиля. Вкладки открываются в том же окне. Планета справа от адреса возвращает к списку. Агентам оставили отдельные окна.
- Ошибка загрузки больше не закрывает адресную строку. Нажмите ⌘L или Ctrl+L для ввода. Подсказки работают локально.
- В новой вкладке можно искать и открывать сайты. Для проверки лимитов GPT нажмите на показатели рядом с планетой.
- На Mac откройте DMG и перетащите Luna в «Программы». MCP уже внутри приложения. В составе этого выпуска нет Lite.

**Перенос данных** · Установленная Luna хранит профили в `~/Library/Application Support/Luna/Data`. Чтобы перенести данные из portable, закройте обе версии и сохраните резервную копию. До первого запуска скопируйте старую папку Data в `~/Library/Application Support/Luna/`. Не заменяйте существующую папку с данными. Для portable по-прежнему доступны ZIP.

**简体中文** · 在 macOS 上打开 DMG，将 Luna 拖入“应用程序”。Windows 用户请完整解压 ZIP。点击配置文件即可在同一窗口浏览，点击地址栏旁的行星即可返回列表。地址栏提供本地建议，加载失败后仍可继续输入。

[Source](https://github.com/wr8wr8/Luna---AI-Swap-Browser/tree/v1.0.0-beta.7) · [MCP guide](https://github.com/wr8wr8/Luna---AI-Swap-Browser/blob/v1.0.0-beta.7/docs/MCP.md)
