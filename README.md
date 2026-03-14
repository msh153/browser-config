# Waterfox Browser Config

Personal browser customization for [Waterfox](https://www.waterfox.net/) — keyboard shortcuts via `userChrome.js` and a clipboard utility extension.

## Files

```
waterfox-config/
├── chrome/
│   └── userChrome.js          # Keyboard shortcuts for browser built-ins
└── extensions/
    └── clipboard-url-fixer/
        ├── manifest.json
        └── background.js      # Auto-replaces x.com → fxtwitter.com in clipboard
```

## Keyboard Shortcuts (`userChrome.js`)

| Shortcut | Action |
|---|---|
| `Alt+1` | Translate selected text (built-in Waterfox/Firefox translations panel) |
| `Ctrl+Shift+F` | Search selected text with default search engine |
| `Ctrl+Alt+Shift+C` | Copy a Text Fragment link to selected text (`#:~:text=...`) |

### How it works

- **Translate** — opens the native `SelectTranslationsPanel` with auto-detected source language and your most recently used target language
- **Search** — opens a new tab with the selected text submitted to your default search engine
- **Copy link** — builds a [Text Fragment URL](https://web.dev/text-fragments/) pointing directly to the selected text and copies it to clipboard

## Clipboard URL Fixer (Extension)

Watches the clipboard every 4 seconds. If a copied URL contains `x.com`, it rewrites it to `fxtwitter.com` for better embed previews in messengers.

## Installation

### userChrome.js

1. Open `about:support` in Waterfox
2. Click **Open Folder** next to "Profile Folder"
3. Create a `chrome/` folder inside your profile if it doesn't exist
4. Copy `userChrome.js` into it
5. In `about:config` set `toolkit.legacyUserProfileCustomizations.stylesheets` → `true`
6. Install [userChromeJS](https://github.com/xiaoxiaoflood/firefox-scripts) or equivalent loader that executes `userChrome.js`
7. Restart Waterfox

### Clipboard URL Fixer

1. Open `about:debugging#/runtime/this-firefox`
2. Click **Load Temporary Add-on**
3. Select `manifest.json` from the `extensions/clipboard-url-fixer/` folder

For a permanent install, package as a `.xpi` or use a self-signed extension.

## Compatibility

The `userChrome.js` shortcuts rely on internal browser APIs (`SelectTranslationsPanel`, `messageManager`, `browsingContext`) that may change between versions.

If shortcuts stop working after an update, check the browser console (`Ctrl+Shift+J` → Browser Console) for errors.

## Notes

- Shortcuts do not fire when focus is in the address bar or a chrome UI input
- The translate shortcut auto-detects source language and uses the last-used target language from `browser.translations.mostRecentTargetLanguages`
- Text Fragment links (`#:~:text=`) work in Chromium-based browsers and Firefox/Waterfox 131+
