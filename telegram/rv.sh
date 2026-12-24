python -m ziglang cc -target wasm32-freestanding -O3 -fwrapv -nostdlib -rdynamic -Wl,--no-entry,--export=start,--export=step rv.c -o rv.wasm
