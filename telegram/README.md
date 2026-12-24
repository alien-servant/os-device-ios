# Orbit • Telegram Mini App
Choose a trusted OS image or single source file. The file stays on the device. Tap a guest display for keyboard controls. Shut Down ends the session and discards changes. Telegram Back also exits a running guest.
## Hosting
Run npm ci --ignore-scripts followed by npm run build with Node 22 and Python 3.11+. Serve dist over HTTPS at a dedicated origin. Use a static server such as python3 -m http.server -d dist for local development.
In Telegram, open @BotFather, use /newbot if needed and then /setmenubutton for your bot. Supply the HTTPS site URL and the label Orbit. No token goes into this repository or the app.
## Compatibility
Legacy x86 BIOS disks, floppy images, bootable CDs, Multiboot 1 and bzImage with built-in root, plus RV32IMA flat images or static ELF at 0x80000000. UART 0x10000000. 64 MiB guest RAM. File limit 128 MiB. Unknown raw bytes are tried using heuristics. No universal instruction translation. No guest networking, persistent disk or desktop mouse. Mobile browsers may terminate large compilations.
Single-file MicroPython, Lua, JavaScript (QuickJS), TypeScript, CoffeeScript, SQLite, C, C++, Objective-C, Objective-C++, WAT and Wasm. No package installation or interactive stdin. Programs run in browser workers, not as the phone's native OS. Only run trusted files. Do not use a host origin carrying sensitive data or credentials.
## Components
See dist/Toolchain.txt and dist/v86.txt. Firmware is SeaBIOS rel-1.16.2 as built by copy/v86. See https://github.com/copy/v86/blob/master/bios/fetch-and-build-seabios.sh and web/SeaBIOS.txt. RV engine uses mini-rv32ima by Charles Lohr (CC0). Regenerate rv.b64 using bash rv.sh with ziglang 0.13.0, then base64 -w0 rv.wasm >rv.b64.

## Original standalone x86 build (legacy, separate from dist)
# OS Device for Telegram
Run bash telegram/build.sh on Linux. Serve the telegram folder over HTTPS. For GitHub Pages select GitHub Actions in Settings → Pages and run the OS Device Pages workflow. In @BotFather use /setmenubutton to select your bot, send the deployed HTTPS URL and label the button OS Device. No bot token belongs in this repo.

Any nonempty local file can be tried. Automatic mode guesses CD, floppy, Linux kernel or raw disk. Change boot retries with another method. This is a 128 MiB x86 BIOS PC. Unsupported CPU instructions, missing boot code, UEFI-only images and memory limits can prevent startup. Shut down cuts virtual power and discards session changes. Use trusted images.
