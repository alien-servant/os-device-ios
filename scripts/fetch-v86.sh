#!/bin/sh
# Downloads the v86 emulator engine + BIOS into the app bundle (www/).
# These are binary files, so they are fetched at build time instead of stored in git.
set -eu
cd "$(dirname "$0")/../OSDevice/www"
curl -fsSL -o libv86.js https://cdn.jsdelivr.net/npm/v86@0.5.362/build/libv86.js
curl -fsSL -o v86.wasm https://cdn.jsdelivr.net/npm/v86@0.5.362/build/v86.wasm
curl -fsSL -o seabios.bin https://raw.githubusercontent.com/copy/v86/master/bios/seabios.bin
curl -fsSL -o vgabios.bin https://raw.githubusercontent.com/copy/v86/master/bios/vgabios.bin
ls -la libv86.js v86.wasm seabios.bin vgabios.bin
