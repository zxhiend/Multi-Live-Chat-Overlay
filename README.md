# Multi Live Chat Overlay

A transparent desktop overlay that puts TikTok LIVE, YouTube Live, and Twitch chat in one click-through window. Built with Electron, for Windows 10/11.

![Overlay preview](docs/Screenshot-3.4.0.png)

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
- **Clean title bar** — the upstream credit lives in Settings instead of a permanent watermark.
- **Euler Stream API key** — optional key saved from Settings and encrypted on the PC, for networks where Euler Stream refuses anonymous TikTok signing. `SIGN_API_KEY` still works as a fallback.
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
  api-key-store.js   Encrypted Euler Stream API key persistence
  euler-key-config.js  Applies or clears the Euler key in connector config
  i18n.js       English / Indonesian / Japanese dictionaries
  index.html    Markup and CSP
  styles.css    Panel, feed, overlay styling
  controls.css  Settings controls and shortcut help
  multi.css     Platform badges, stat cards, activity entries
test/tracker.test.mjs
test/api-key.test.mjs
scripts/clean-dist.cjs
docs/Screenshot-3.4.0.png
Jalankan.cmd
```

## TikTok connection and Euler Stream

TikTok uses the unofficial [`tiktok-live-connector`](https://www.npmjs.com/package/tiktok-live-connector) package, which gets its signed TikTok WebSocket URL from [Euler Stream](https://www.eulerstream.com). Neither this fork nor the upstream project ships with a bundled Euler Stream API key, so TikTok normally connects on Euler Stream's anonymous tier. YouTube and Twitch do not use Euler Stream.

- If TikTok fails with `[Sign Error] ... status 401` and a message like **"Anonymous access is not available from your network"**, Euler Stream is refusing anonymous signing from that network. This is common on VPNs, proxies, and shared or flagged IPs; switching networks or turning off a VPN may work.
- To use an API key, create a free one at [eulerstream.com](https://www.eulerstream.com), open the overlay's gear menu, paste it into **Euler Stream API key**, and click **Save**. The key is optional, affects TikTok only, and is stored encrypted on this PC with Electron `safeStorage` (Windows DPAPI) in the app's `userData` folder. The app never displays the saved key back in full.

  New TikTok connections use the saved key immediately and after a restart. TikTok sources that were already connected keep their old credentials, so disconnect and re-add them to apply a changed key. Click **Clear** to remove the saved key and return to anonymous access. If OS secure storage is unavailable, the key is kept in memory for the current session only and is not written to disk.

- Advanced: the app still honors the `SIGN_API_KEY` environment variable when no key is saved in Settings. A saved key takes precedence; clearing it falls back to the environment variable. The variable must exist before launch, for example from Command Prompt opened in the exe's folder (the 3.4.0 release file is `Multi-Live-Chat-Overlay-3.4.0.exe`):

  ```bat
  set "SIGN_API_KEY=your_key_here"
  "Multi-Live-Chat-Overlay-3.4.0.exe"
  ```

  `set` is Command Prompt syntax, not PowerShell (`$env:SIGN_API_KEY = "your_key_here"`). To make it permanent for double-clicking the exe, add a user environment variable named `SIGN_API_KEY` or run `setx SIGN_API_KEY "your_key_here"`, then restart the overlay. `SIGN_API_URL` can point at a different compatible sign server.

**Does every chat message count as a request? No.** Once TikTok is connected, chat, gifts, likes, joins, and viewer updates are pushed over the already-open TikTok WebSocket. They do not call Euler Stream, so a busy stream with thousands of messages still uses no extra requests.

Requests are HTTP API calls to Euler Stream, mainly the signing/connect step:

- **1 request per normal TikTok connection** (occasionally 2 if the room-ID lookup falls back to Euler Stream). Room info is fetched directly from TikTok.
- **Every reconnect, new connection attempt, or additional TikTok source** uses requests again.
- The **distinct LIVE rooms/day** quota counts each room the first time it is connected in a UTC day. Reconnecting to the same room does not consume another room, but the reconnect still uses a signing request.
- YouTube and Twitch do not use Euler Stream at all.

Current Euler Stream limits:

- Anonymous (no API key, per network/IP): **5 requests/minute, 30/hour, 100/day**
- Free Euler Stream API key (Community plan): **1,500 requests/day, 100 distinct LIVE rooms/day, 25 concurrent LIVE WebSockets**
- Exceeding the request limit returns HTTP **429**; exceeding distinct daily rooms closes the WebSocket with **4429**
- A network refused with **401** gets none of the anonymous allowance; it must use an API key (or a different network)

Euler Stream controls these limits and can change them; see the [rate-limit docs](https://www.eulerstream.com/docs/api/rate-limits) and [pricing](https://www.eulerstream.com/pricing). The anonymous per-minute/hour/day values above are what Euler Stream's public rate-limit endpoint reports for anonymous connections.

## Notes and limitations

- TikTok uses [`tiktok-live-connector`](https://www.npmjs.com/package/tiktok-live-connector), an unofficial library that reads public webcast events. YouTube viewer/like counts come from scraping the public watch page, and Twitch viewer counts use Twitch's public GraphQL endpoint. Any of these can break or get rate-limited when the platforms change.
- Viewer counts may lag a few seconds after connecting; YouTube is polled every 10 seconds, Twitch every 15.
- Twitch top gifters counts Bits from cheers. Subscriptions and resubscriptions are shown in the feed but aren't added to the gifter total because Twitch chat events don't include their price.
- Not affiliated with, sponsored by, or endorsed by TikTok/ByteDance, YouTube/Google, or Twitch. The app never asks for account passwords and only reads publicly available LIVE activity.
- No lint setup yet; `npm test` covers the tracker and API-key modules, and `clean-dist.cjs` only clears old build output.

## Credits

Original app, UI, and branding: **Rizki Fadhillah** — [rizkif-com/Tiktok-Live-Chat-Overlay](https://github.com/rizkif-com/Tiktok-Live-Chat-Overlay).  
Fork maintained by [zxhiend](https://github.com/zxhiend).
