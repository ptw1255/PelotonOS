# PelotonOS

A minimalist **Liquid Glass** Bike OS blueprint and interactive hardware simulator targeting the **Peloton Bike Gen 2 (`PLTN-RB1V1`)** — built with React, TypeScript, Vite, and Tailwind CSS so you can design and click through the full riding experience on macOS before deploying to the bike.

## Features

- **Minimalist Home Stage:** Three spacious hero actions (**Ride**, **Watch**, **Connect**) and a floating monochrome Liquid Glass dock (`Apple TV+`, `YouTube`, `Netflix`, `Spotify`, `Workouts`, `History`).
- **Apple Native Color & 4-Tier Button System:** Apple System Blue (`#0A84FF`) confirmations, luminous white prominent pills, frosted secondary glass pills, calm destructive pills, and monochrome dock controls.
- **Power Zone Ride Cockpit:** Live scrolling SVG power timeline, 7-zone horizontal meter, interval cues, and balanced Cadence / Output / Resistance cards.
- **Watch & Ride Floating Overlay:** Compact, expanded, and corner-peek metrics pills snapped top or bottom over simulated streaming apps (`Apple TV+`, `YouTube`, `Netflix`, `Spotify`).
- **Simulated Native Apple TV Sign-In:** tvOS-style QR code + 6-character activation code flow with Face ID confirmation and Passkey tab.
- **Apple Watch → Apple Health (BLE FTMS):** Default Apple Watch pairing (`CPS 0x1818 · CSC 0x1816 · FTMS 0x1826`) with a watchOS 10+ setup guide and simulated `/dev/ttyMT0` UART serial frames (`0xF5` power, `0xF6` cadence, `0xF7` resistance).
- **Workout-Friendly Ergonomics:** Tap outside any modal/card to dismiss or return, tap the floating metrics cluster to jump back to the Cockpit, `Escape` step-back navigation, and a live `● Live Ride` pill so an active workout is never lost.
- **Multi-Rider Profiles & History:** Two local profiles persisted in `localStorage` with automatic FTP-derived power zones and Activity rings.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:5174`.

### Keyboard Shortcuts (Simulator)

- `↑` / `↓` — Adjust resistance (±2%)
- `←` / `→` — Adjust cadence (±3 RPM)
- `Space` — Pause / resume active ride
- `Escape` — Dismiss sheet / return to Cockpit

### Custom Wallpaper

By default, PelotonOS loads the bundled procedural twilight backdrop at `public/wallpaper-default.svg`. To use your own background image locally without committing it, place any image at:

```text
public/wallpaper.jpg
```

It is already listed in `.gitignore` and automatically falls back to `public/wallpaper-default.svg` if absent.

## Target Hardware Stack (`PLTN-RB1V1`)

This UI blueprint is designed to pair with the open-source, no-root Android 7.0 (`API 24`) stack on Peloton Bike Gen 2 (`MediaTek MT8173`, 2 GB RAM, 21.5" 1080p):

1. **[OpenPelo](https://github.com/doudar/openpelo):** Enables ADB debugging and swaps the launcher cleanly (reversible).
2. **[Grupetto](https://github.com/doudar/grupetto) / [QZ (qdomyos-zwift)](https://github.com/cagnulein/qdomyos-zwift):** Reads `/dev/ttyMT0 @ 19200 8N1` serial sensor telemetry and broadcasts BLE FTMS / CPS / CSC to your **Apple Watch** (writing workouts straight into **Apple Health** & Activity rings) or Zwift.
3. **PelotonOS Launcher:** Ports this UI as a lean native Android launcher + `SYSTEM_ALERT_WINDOW` floating metrics overlay.

## Disclaimer

PelotonOS is an independent open-source hobby project and is not affiliated with, endorsed by, or sponsored by Peloton Interactive, Inc., Apple Inc., YouTube, Netflix, Spotify, or Zwift. All streaming surfaces, serial frames, and sign-in flows in this web blueprint are locally simulated.

## License

[MIT](LICENSE)
