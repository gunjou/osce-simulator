#!/usr/bin/env bash
# Deploy update terbaru di VPS: tarik main, build ke folder sementara, lalu tukar ke dist/ yang disajikan Nginx.
# Pemakaian (di VPS, dari folder proyek): ./deploy.sh
set -euo pipefail
cd "$(dirname "$0")"

# jangan timpa perubahan lokal yang belum di-commit di VPS
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  echo "Ada perubahan lokal yang belum di-commit. Batalkan dulu (git status)." >&2
  exit 1
fi

echo "==> Tarik kode terbaru"
git pull --ff-only

echo "==> Pasang dependency"
npm ci

echo "==> Cek tipe & build"
npx tsc -b
rm -rf dist-new
npx vite build --outDir dist-new --emptyOutDir

# tukar folder: dist/ tidak pernah kosong saat situs diakses
echo "==> Aktifkan build baru"
rm -rf dist-old
[ -d dist ] && mv dist dist-old
mv dist-new dist
rm -rf dist-old

echo "==> Selesai: $(git log -1 --format='%h %s')"
