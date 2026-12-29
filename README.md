# Multi Live Chat Overlay

A transparent desktop overlay that puts TikTok LIVE, YouTube Live, and Twitch chat in one click-through window. Built with Electron, for Windows 10/11.

![Overlay preview](docs/Screenshot.png)

Portable builds are on [Releases](https://github.com/zxhiend/Multi-Live-Chat-Overlay/releases/latest). This is a desktop-focused fork of [rizkif-com/Tiktok-Live-Chat-Overlay](https://github.com/rizkif-com/Tiktok-Live-Chat-Overlay) by Rizki Fadhillah.

## What this fork changes

- **Languages** — English (default), Indonesian, and Japanese in Settings → Language. Covers the UI, notices, errors, and number formatting; the choice is saved.
- **Pinned mode** — separate background and pinned UI opacity, a Pinned badge in the title bar, `Ctrl` + `Shift` + arrow keys for opacity, and `Ctrl` + `Shift` + wheel for chat scrolling while click-through is active.
- **Text size** scales chat and interface text together; text size and opacity persist between launches.
- **Clear chat** in Settings wipes the feed and comment counter without disconnecting sources.
- **Feed notices** — TikTok viewer joins and likes appear in the feed. A user's like notifies once per stay and again if they rejoin and like again.
- **Top viewers and gifters** — the host account is filtered out of top viewers, and a top gifters row sits underneath using each platform's own unit: TikTok coins, YouTube Super Chat totals in their currency, and Twitch Bits from cheers. Totals are ranked only within the same platform/currency; with several platforms or currencies connected, the row shows each group's top gifter first and fills the remaining slots by rank (up to 3 chips). Both rows can be shown or hidden in Settings.
- **Shortcut help** in Settings lists each shortcut on its own row instead of one cramped line.
- **Desktop only** — the upstream Android companion/mobile web server, Lite mode, and Xbox Game Bar widget were removed. Their source assets were never present in this repository.
- **Hardening** — single-instance lock, click-through only enables while `Ctrl` + `Shift` + `X` is registered, fetch timeouts on stats polling, and TikTok errors are surfaced in the UI.

## Using it

1. Download the `.exe` from [Releases](https://github.com/zxhiend/Multi-Live-Chat-Overlay/releases/latest) (or run the one in `dist/`).
2. Pick TikTok, YouTube, or Twitch, enter a username / URL / video ID / channel ID, and click **Add**.
3. Repeat for more sources. Messages get a platform badge; viewer stats, top viewers, and top gifters update as events arrive.

The build is portable (no installer) and unsigned, so Windows SmartScreen may show a warning on first launch.

## Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl` + `Shift` + `X` | Toggle click-through |
| `Ctrl` + `Shift` + `O` | Bring the overlay back / re-assert always-on-top |
| `Ctrl` + `Shift` + `↑` / `↓` | Background opacity ±5 (click-through only) |
| `Ctrl` + `Shift` + `→` / `←` | Pinned UI opacity ±5 (click-through only) |
| `Ctrl` + `Shift` + wheel | Scroll chat (click-through only) |

While click-through is on, the window ignores the mouse, so those shortcuts are how you adjust opacity and read older messages. If another app already owns `Ctrl` + `Shift` + `X`, click-through won't enable at all rather than trapping the window.

Global shortcuts and the wheel hook only see input aimed at windows with the same or lower privilege level. If your game runs as administrator, run the overlay as administrator too.

## Run from source

Requires Windows 10/11, Node.js 20+, and npm.

```powershell
npm install
npm start
```

`Jalankan.cmd` does the same thing (`npm install` when `node_modules` is missing, then `npm start`).

`npm test` runs the tracker unit tests with Node's built-in test runner.

Build the portable exe (removes older `dist/*.exe` files first):

```powershell
npm run pack
```

The output lands in `dist/`. The `pack:linux` and `pack:linux:appimage` scripts are inherited from upstream; this fork is developed and tested on Windows.

## Project layout

```text
src/
  main.js       Electron window, IPC, TikTok/YouTube/Twitch connections
  preload.cjs   contextBridge API exposed to the renderer
  renderer.js   UI logic (feed, stats, settings, shortcuts)
  tiktok-tracker.js  Per-join like state, top viewers/gifters helpers
  gift-tracker.js    Currency parsing and platform gifter totals
  i18n.js       English / Indonesian / Japanese dictionaries
  index.html    Markup and CSP
  styles.css    Panel, feed, overlay styling
  controls.css  Settings controls and shortcut help
  multi.css     Platform badges, stat cards, activity entries
test/tracker.test.mjs
scripts/clean-dist.cjs
docs/Screenshot.png
Jalankan.cmd
```

## Notes and limitations

- TikTok uses [`tiktok-live-connector`](https://www.npmjs.com/package/tiktok-live-connector), an unofficial library that reads public webcast events. YouTube viewer/like counts come from scraping the public watch page, and Twitch viewer counts use Twitch's public GraphQL endpoint. Any of these can break or get rate-limited when the platforms change.
- Viewer counts may lag a few seconds after connecting; YouTube is polled every 10 seconds, Twitch every 15.
- Twitch top gifters counts Bits from cheers. Subscriptions and resubscriptions are shown in the feed but aren't added to the gifter total because Twitch chat events don't include their price.
- Not affiliated with, sponsored by, or endorsed by TikTok/ByteDance, YouTube/Google, or Twitch. The app never asks for account passwords and only reads publicly available LIVE activity.
- No test or lint setup yet; `clean-dist.cjs` only clears old build output.

## Credits

Original app, UI, and watermark: **Rizki Fadhillah** — [rizkif-com/Tiktok-Live-Chat-Overlay](https://github.com/rizkif-com/Tiktok-Live-Chat-Overlay).  
Fork maintained by [zxhiend](https://github.com/zxhiend).
