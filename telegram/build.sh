#!/bin/bash
set -eu
cd "$(dirname "$0")"
for file in libv86.js v86.wasm v86-fallback.wasm; do
 curl --retry 3 -fsSL "https://cdn.jsdelivr.net/npm/v86@0.5.494+g3d290f2/build/$file" -o "$file"
done
for file in seabios.bin vgabios.bin; do
 curl --retry 3 -fsSL "https://raw.githubusercontent.com/copy/v86/3d290f2fcdde31e41a70374fc87fc6ba19bc6849/bios/$file" -o "$file"
done
curl --retry 3 -fsSL https://telegram.org/js/telegram-web-app.js -o telegram.js
curl --retry 3 -fsSL https://copy.sh/v86/images/linux.iso -o linux.iso
sha256sum -c - <<'HASH'
512855811e6888bc85dbd3d7a3b0b54f28232d9eb0ec7252bd9f01cc60691d04  libv86.js
bf0ad6785498c743803117ac2d2f780d1d193afe98627e353cc91a9ac736bfd2  v86-fallback.wasm
89743e8a7cceb91f8a702b0bd84b975711e7feacff7803f577cde3cb4087502a  v86.wasm
73e3f359102e3a9982c35fce98eb7cd08f18303ac7f1ba6ebfbe6cdc1c244d98  seabios.bin
a4bc0d80cc3ca028c73dafa8fee396b8d054ce87ebd8abfbd31b06b437607880  vgabios.bin
b311d065b9acc17e5bf1dd4d12f06e70efaf2f0d8b2c7be3bbbb25076f494885  linux.iso
HASH
