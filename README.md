# Claude Code + VS Code + n8n Reference 2026

> Справочник · Reference · [GitHub Pages](https://github.com/Russiantyz1982/devref)

![Version](https://img.shields.io/badge/version-1.0.0-green)
![License](https://img.shields.io/badge/license-MIT-blue)
![Claude Code](https://img.shields.io/badge/Claude_Code-v2.1.116+-brightgreen)

---

## RU

Одностраничный публичный справочник, объединяющий три базы знаний:

- **Claude Code v2.1.116+** — 53 slash-команды, 57 CLI-флагов, 29 горячих клавиш, 6 режимов разрешений, 26 hook-событий, 28 ENV-переменных, файловая структура, модели и цены
- **VS Code** — 64 команды с категориями: навигация, редактирование, поиск, Git, терминал, отладка, расширения
- **n8n** — 67 нод с категориями: Trigger, Core, Messaging, Productivity, Database, Cloud, AI, DevOps, Files, Utils

### Функции

- 🔍 Глобальный поиск по всем базам, debounce 150ms, подсветка совпадений
- 🏷️ Chip-фильтры по категориям в каждом разделе
- 🌐 Двуязычный UI: RU/EN, переключатель в шапке, `?lang=` в URL
- 🎨 Тёмная/светлая тема, `localStorage` + `prefers-color-scheme`
- 💾 Service Worker, офлайн-работа (stale-while-revalidate)
- 💸 Донат USDT-TRC20 с локальной генерацией QR

### Быстрый старт

```bash
# Открыть локально
npx serve .
# или просто открыть index.html в браузере
```

### Деплой на GitHub Pages

1. Залить репозиторий на GitHub (публичный)
2. Settings → Pages → Source: `main` / `root`
3. CI автоматически деплоит при push в `main`

### QR-код (донат)

Скачайте библиотеку в `vendor/`:
```bash
curl -o vendor/qrcode.min.js \
  https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js
```

---

## EN

Single-page public reference combining three knowledge bases:

- **Claude Code v2.1.116+** — slash commands, CLI flags, keybindings, permission modes, hooks, ENV vars, file structure, models & pricing
- **VS Code** — 64 commands: navigation, editing, search, Git, terminal, debug, extensions
- **n8n** — 67 nodes: Trigger, Core, Messaging, Productivity, Database, Cloud, AI, DevOps, Files, Utils

### Features

- 🔍 Global search across all sections, 150ms debounce, match highlighting
- 🏷️ Category chip filters in each section
- 🌐 Bilingual UI: RU/EN, header toggle, `?lang=` URL param
- 🎨 Dark/light theme with localStorage and `prefers-color-scheme`
- 💾 Service Worker for offline use (stale-while-revalidate)
- 💸 USDT-TRC20 donate block with local QR generation

### Quick start

```bash
npx serve .
# or just open index.html in browser
```

### Deploy to GitHub Pages

1. Push repo to GitHub (public)
2. Settings → Pages → Source: `main` / `root`
3. CI auto-deploys on push to `main`

---

## Stack

- HTML5 + CSS3 (Custom Properties, Grid, Flex) + Vanilla JS (ES2022)
- No bundlers, no frameworks
- QR: [qrcodejs](https://github.com/davidshimjs/qrcodejs) (MIT), local in `/vendor`
- Fonts: Inter + JetBrains Mono (Google Fonts CDN)

## License

MIT © 2026
