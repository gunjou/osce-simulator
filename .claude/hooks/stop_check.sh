#!/bin/sh
# Ingatkan update PROGRESS.md bila ada perubahan kode tapi PROGRESS belum disentuh. Sekali saja per giliran.
input=$(cat)
echo "$input" | grep -q '"stop_hook_active": *true' && exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 0
changed=$(git status --porcelain 2>/dev/null | grep -v 'docs/PROGRESS.md')
[ -z "$changed" ] && exit 0
git status --porcelain 2>/dev/null | grep -q 'docs/PROGRESS.md' && exit 0
echo "Ada perubahan belum di-commit tapi docs/PROGRESS.md belum diperbarui. Jika tugas selesai/berhenti di tengah, perbarui bagian Sekarang (handoff) & Todo." >&2
exit 2
