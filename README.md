# OS Device — iOS app

iOS version of OS Device for Christopher's iPhone 8. Sideload it with
[Sideloadly](https://sideloadly.io/) using a free Apple ID
(signs for 7 days, 3 sideloaded apps max, re-sign weekly).

## What it does

- Accept-required opening screen. Accepting reads device info the
  app/browser allows and shows it on screen only. Nothing sent or stored.
  No accept = no entry.
- 5 press-to-boot OS systems (downloaded/installed on first press, then booted
  in the v86 x86 emulator inside the app):
  1. FreeDOS
  2. KolibriOS
  3. Buildroot Linux
  4. Linux (CD)
  5. OpenBSD floppy
- Install your own OS file: pick `.iso` / `.img` / `.bin` from Files,
  or paste a download link — the app downloads it, installs it into
  Documents/OSFiles, and boots it.
- Power off button and Esc/Tab/Enter/arrow keys.

Plain limit: small PC systems boot here. Big modern Windows, Android and
phone OS files will not boot in this emulator. Not "any and all" OS.

## Get the IPA

GitHub Actions (macOS) builds an **unsigned** IPA on every push:
repo → Releases → latest `build-N` → `OSDevice-unsigned.ipa`.
Sideloadly signs it with your free Apple ID during install.

## Build yourself (Mac)

```sh
brew install xcodegen
sh scripts/fetch-v86.sh
xcodegen generate
open OSDevice.xcodeproj
```

## Source layout

- `OSDevice/` — Swift UIKit + WKWebView shell, document picker, downloader
- `OSDevice/www/index.html` — OS loader page (v86)
- `scripts/fetch-v86.sh` — downloads v86 engine + BIOS at build time
  (binary files are not stored in git)
- `.github/workflows/build-ipa.yml` — macOS build → unsigned IPA → Release
