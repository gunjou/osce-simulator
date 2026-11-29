# Progres

<!-- Aturan update:
- Perbarui setiap selesai tugas. Maks ±80 baris.
- "Sekarang": handoff 1–5 baris. "Todo": checklist fase berjalan; centang saat selesai, ganti saat pindah fase.
- "Selesai": hanya fase berjalan, 1 baris/item + tanggal absolut.
- Fase selesai atau file > 80 baris: pindahkan item lama ke docs/log/YYYY-MM.md.
- "Keputusan": hanya yang berlaku ke depan, 1 baris + alasan.
-->

## Sekarang
- Status: F0 dimulai. Project Vite + React 19 + TS terpasang dengan R3F, drei, Rapier, Zustand, nipplejs, react-router, Tailwind v4. `src/App.tsx` = smoke test (kubus jatuh). Build lolos.
- Setengah jadi: —
- Langkah persis berikutnya: buat `src/features/osce/` + lazy route `/osce/play` (react-router), lalu character controller third-person + kamera follow.
- Cek cepat kondisi: `npm run build && npm run lint`

## Roadmap
1. [ ] F0 Prototipe (3–4 mgg) — gate: 1 kasus konseling main sampai skor, PC & HP
2. [ ] F1 Game MVP (4–6 mgg) — Racik, Distribusi, gedung lengkap, backend `osce`, scoring server
3. [ ] F2 CMS & rilis (3–4 mgg) — gate: Definisi selesai MVP (desain §Risiko)
4. [ ] F3 Toko & coin (3–4 mgg)
5. [ ] F4 Industri & optimasi (3–4 mgg)
6. [ ] F5 Pasien AI (4–6 mgg)

## Todo (fase berjalan: 0 — Prototipe)
- [x] Setup R3F + Rapier + Zustand + Tailwind (project Vite)
- [ ] Feature folder `osce` + lazy route `/osce/play`
- [ ] Base character rig + 1 set item dasar + animasi idle/jalan/lari (Mixamo)
- [ ] Character controller third-person + kamera follow dengan collision dinding
- [ ] Kontrol PC & HP (joystick + touch kamera), overlay landscape
- [ ] Lorong low-poly + 3 pintu + 1 ruang Konseling (≥5×5 m)
- [ ] Sistem interaksi ("[E]" + kamera interaksi), timer, bel, panel soal di pintu
- [ ] NPC pasien + dialog tree dari JSON lokal
- [ ] Event log + scoring rubrik di frontend (sementara) + layar hasil sederhana

## Selesai (fase berjalan)
- 2026-11-29 Init project Vite React-TS + library 3D/state/UI; dokumentasi konteks (CLAUDE.md, docs/, .claude hooks)

## Keputusan
- Vite + React 19 + TS standalone dulu; disesuaikan ke app Syndrome UKAI saat integrasi — versi React mengikuti, user konfirmasi tidak masalah.
- Tailwind v4 via `@tailwindcss/vite` — tanpa file config, setup minimal.
- Howler & dekoder Draco/Meshopt ditunda sampai ada audio/aset .glb — YAGNI.
- Scoring F0 di frontend bersifat sementara; tulis sebagai fungsi murni agar mudah dipindah ke server F1.
