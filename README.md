# 🔍 Image Zoom Popup

A Chrome extension that displays any image full-screen with a single right-click.

[日本語版はこちら](README_ja.md)

![Chrome Web Store](https://img.shields.io/badge/Chrome-Extension-4285F4?logo=googlechrome&logoColor=white)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-green)
![License](https://img.shields.io/badge/License-MIT-blue)

---

## Features

- **Right-click → Zoom** — Launch instantly from the context menu
- **Wheel zoom** — Smooth zoom in/out with the mouse wheel
- **Drag to pan** — Move around the image when zoomed in
- **Toolbar controls** — `−` / `↺` / `+` buttons for zoom and reset
- **Download** — Save the image directly from the overlay (cross-origin supported)
- **Auto high-res URL** — Automatically resolves full-resolution images on Google, Shopify, WordPress, and more
- **Keyboard support** — Press `Esc` to close

## Screenshot

![Screenshot](store/screenshot_01.png)

## Installation

### Chrome Web Store (recommended)

> *(Link will be added after publishing)*

### Manual install (for developers)

1. Clone this repository
   ```bash
   git clone https://github.com/nakashun-mf/iEx_image-zoom.git
   ```
2. Open `chrome://extensions` in Chrome
3. Enable **Developer mode**
4. Click **Load unpacked** → select the cloned folder

## Usage

1. Right-click any image on a webpage
2. Select **"🔍 Zoom Image"**
3. The image opens in a full-screen overlay

| Action | Result |
|---|---|
| Mouse wheel | Zoom in / out |
| Drag | Pan while zoomed in |
| `↺` button | Reset to original size |
| Save button | Download the image |
| `Esc` / click outside | Close |

## Permissions

| Permission | Purpose |
|---|---|
| `contextMenus` | Add item to the right-click menu |
| `activeTab` | Access the tab only when the user explicitly right-clicks |
| `scripting` | Dynamically inject UI script and styles |
| `downloads` | Download cross-origin images |

No broad host permissions (`host_permissions`) are used.

## Privacy

No user data is collected or transmitted. All processing happens locally in your browser.

→ [Privacy Policy](store/privacy-policy.html)

## File Structure

```
image-zoom-extension/
├── manifest.json         # Extension config (Manifest V3)
├── background.js         # Service Worker (context menu & injection)
├── content.js            # Zoom UI logic
├── popup.css             # Overlay styles
├── icon16.png
├── icon48.png
├── icon128.png
├── _locales/             # i18n
│   ├── ja/messages.json
│   └── en/messages.json
└── store/                # Chrome Web Store assets
    ├── screenshot_01.png
    ├── promo_440x280.png
    ├── description_ja.txt
    ├── description_en.txt
    ├── store_settings.txt
    └── privacy-policy.html
```

## License

MIT
