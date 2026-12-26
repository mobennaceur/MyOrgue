#!/bin/sh
# Compile le moteur pour les essais sur ordinateur (bibliothèque partagée) et pour le Web (WebAssembly).
set -e
cd "$(dirname "$0")"; mkdir -p ../build
FLAGS="-std=c++17 -O3 -fno-exceptions -fno-rtti -Wall -Wextra -Wno-misleading-indentation"
SRC="src/engine.cpp src/voice.cpp src/bank.cpp"
case "${1:-tout}" in tout|natif) ${CXX:-g++} $FLAGS -Wno-class-memaccess -march=native -fPIC -shared -o ../build/liborgue.so $SRC;; esac
case "${1:-tout}" in tout|web) ${WASMCXX:-clang++} --target=wasm32-wasi $FLAGS -DORGUE_WASM -ffast-math -msimd128 -mbulk-memory -mexec-model=reactor -o ../web/public/orgue.wasm $SRC src/wasm.cpp -Wl,--no-entry -Wl,--strip-all -Wl,-z,stack-size=262144 -Wl,--initial-memory=67108864 -Wl,--max-memory=1073741824
  command -v wasm-opt >/dev/null && wasm-opt -O3 --enable-simd --enable-bulk-memory --enable-sign-ext --enable-mutable-globals --enable-nontrapping-float-to-int -o ../web/public/orgue.wasm ../web/public/orgue.wasm || true;; esac
