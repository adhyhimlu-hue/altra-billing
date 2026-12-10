#!/usr/bin/env bash
set -euo pipefail

echo "=================================================="
echo "  ALTRA-BILLING — Linux Packaging Build Script"
echo "=================================================="

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js belum terpasang. Pasang Node.js v20+ terlebih dahulu."
  exit 1
fi

if [ ! -f "index.html" ]; then
  echo "[ERROR] File 'index.html' tidak ditemukan di root repositori."
  exit 1
fi

echo "[1/3] Menginstal dependensi..."
if [ -f "package-lock.json" ]; then
  npm ci
else
  npm install
fi

echo "[2/3] Membangun paket Linux (AppImage, .deb, .tar.gz)..."
rm -rf dist
npm run build:linux

echo "[3/3] Menghasilkan checksum SHA-256..."
cd dist
sha256sum *.AppImage *.deb *.tar.gz > SHA256SUMS.txt
cd ..

echo "Build selesai! Hasil berada di folder ./dist/"
ls -lh dist/*.AppImage dist/*.deb dist/*.tar.gz dist/SHA256SUMS.txt
