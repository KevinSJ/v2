# Miniflux Custom UI (Reeder-Inspired Editorial Theme & UX Script)

A modern, Reeder-inspired **Custom CSS** and **Custom JavaScript** bundle for Miniflux v2 designed for comfortable reading, clean visual hierarchy, automatic light/dark theming, and mobile/PWA ergonomics — with zero external dependencies and full compliance with Miniflux's strict **Content Security Policy (CSP)** and **Trusted Types**.

## Features

### Custom CSS (`custom.css` / `custom.min.css`)
- **Warm editorial palette** with automatic Light & Dark mode (`prefers-color-scheme`) plus manual override support via `custom.js`.
- **Sticky frosted-glass navigation bar** with pill active indicators, crisp unread counters, and a two-column mobile menu drawer.
- **Reeder-style list cards** with unread indicator dots, clean left-accent highlight for keyboard-selected items (`.current-item`), dot-separated metadata, and subtle hover-revealed action icons.
- **Editorial article reading view** (`720px` optimal reading width, generous line-height, left-bordered blockquotes, rounded code blocks, pill action toolbar, and refined tables/enclosures).
- **Polished forms, settings, alerts, pagination, and centered keyboard shortcuts modal** with `<kbd>` badges.
- **Configurable CSS variables** at the top of `custom.css` (`--mf-max-width`, `--mf-reading-width`, `--mf-entry-font-size`, `--mf-entry-line-height`, `--mf-card-actions-opacity`, etc.).

### Custom JavaScript (`custom.js` / `custom.min.js`)
- **Theme Switcher** (`Auto` / `Light` / `Dark`) persisted in `localStorage`.
- **Reader Typography Controls** on article pages: adjust font size (`A−` / `A+`) and toggle between **Sans-serif** and **Serif** reading fonts (persisted in `localStorage`).
- **Reading Progress Bar** fixed at the top of article pages.
- **Smart Auto-Hide Sticky Header** that tucks away while scrolling down and reappears when scrolling up.
- **Instant Client-Side Filter Bar** on list views (Unread, Starred, History, Feeds, Categories) — press `Ctrl+K` / `Cmd+K` to focus and `Esc` to clear, without conflicting with Miniflux's `/` global search.
- **Code Block Copy Button** on `<pre>` blocks in articles.
- **Accessible Fullscreen Image Lightbox** when clicking standalone images inside articles (`Esc` or click to close).
- **Back-to-Top Button** in the floating dock and **auto-dismissing success flash alerts**.
- **CSP & Trusted Types compliant**: constructs all DOM elements safely without `innerHTML`, inline styles, or inline event handlers.

## Installation

1. Open Miniflux and navigate to **Settings → Application Settings**.
2. Set **Theme** to **`System - Sans Serif`** (recommended so light/dark mode follows your OS automatically).
3. Copy the contents of [`custom.min.css`](./custom.min.css) (or [`custom.css`](./custom.css) if you want to edit variables) and paste it into **Custom CSS**.
4. Copy the contents of [`custom.min.js`](./custom.min.js) (or [`custom.js`](./custom.js)) and paste it into **Custom JavaScript**.
5. Click **Update**.

> **Tip:** Both files work independently — you can use `custom.css` on its own if you prefer a CSS-only setup.

## Screenshots

### Unread List — Light Mode
![Unread List Light Mode](./screenshots/unread-light.png)

### Unread List — Dark Mode
![Unread List Dark Mode](./screenshots/unread-dark.png)

### Article Reading View — Light Mode
![Article Reading View Light Mode](./screenshots/entry-light.png)

### Article Reading View — Dark Mode (Serif)
![Article Reading View Dark Mode Serif](./screenshots/entry-dark.png)

### Mobile PWA View
![Mobile Unread View](./screenshots/mobile-unread.png)
