#!/bin/sh
# Suntik status kerja ke konteks sesi baru (hemat: hanya Sekarang + Todo + 5 commit terakhir)
cd "$CLAUDE_PROJECT_DIR" || exit 0
awk '/^## Sekarang/{p=1} /^## Roadmap/{p=0} /^## Todo/{p=1} /^## Selesai/{p=0} p' docs/PROGRESS.md
echo "## Commit terakhir"; git log --oneline -5 2>/dev/null
echo "## Belum di-commit"; git status --short 2>/dev/null | head -15
