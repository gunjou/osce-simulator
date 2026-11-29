# Progres

<!-- Aturan update:
- Perbarui setiap selesai tugas. Maks ±80 baris.
- "Sekarang": handoff 1–5 baris. "Todo": checklist fase berjalan; centang saat selesai, ganti saat pindah fase.
- "Selesai": hanya fase berjalan, 1 baris/item + tanggal absolut.
- Fase selesai atau file > 80 baris: pindahkan item lama ke docs/log/YYYY-MM.md.
- "Keputusan": hanya yang berlaku ke depan, 1 baris + alasan.
-->

## Sekarang
- Status: F0 berjalan. Karakter ber-rig Quaternius (CC0) + animasi idle/jalan/lari menggantikan kapsul; dicek di Chrome.
- Setengah jadi: tombol Interaksi & Tas HP (menunggu sistem interaksi). Karakter masih tubuh dasar (pakaian dalam, tanpa rambut) — jas apoteker, celana, rambut belum ada.
- Langkah persis berikutnya: lorong low-poly + 3 pintu + ruang Konseling ≥5×5 m. Paralel: putuskan sumber outfit jas apoteker (lihat Keputusan).
- Cek cepat kondisi: `npm run build && npm run lint && node src/features/osce/engine/rig.check.ts`

## Roadmap
1. [ ] F0 Prototipe (3–4 mgg) — gate: 1 kasus konseling main sampai skor, PC & HP
2. [ ] F1 Game MVP (4–6 mgg) — Racik, Distribusi, gedung lengkap, backend `osce`, scoring server
3. [ ] F2 CMS & rilis (3–4 mgg) — gate: Definisi selesai MVP (desain §Risiko)
4. [ ] F3 Toko & coin (3–4 mgg)
5. [ ] F4 Industri & optimasi (3–4 mgg)
6. [ ] F5 Pasien AI (4–6 mgg)

## Todo (fase berjalan: 0 — Prototipe)
- [x] Setup R3F + Rapier + Zustand + Tailwind (project Vite)
- [x] Feature folder `osce` + lazy route `/osce/play`
- [~] Base character rig + animasi idle/jalan/lari (Quaternius) — item dasar (jas, celana, rambut) belum
- [x] Character controller third-person + kamera follow dengan collision dinding
- [x] Kontrol PC & HP (joystick + touch kamera), overlay landscape
- [ ] Lorong low-poly + 3 pintu + 1 ruang Konseling (≥5×5 m)
- [ ] Sistem interaksi ("[E]" + kamera interaksi), timer, bel, panel soal di pintu
- [ ] NPC pasien + dialog tree dari JSON lokal
- [ ] Event log + scoring rubrik di frontend (sementara) + layar hasil sederhana

## Selesai (fase berjalan)
- 2026-11-29 Init project Vite React-TS + library 3D/state/UI; dokumentasi konteks (CLAUDE.md, docs/, .claude hooks)
- 2026-11-29 Feature folder `src/features/osce/` + lazy route `/osce/play` (chunk 3D terpisah)
- 2026-11-29 PlayerController (Rapier KinematicCharacterController) + ThirdPersonCamera (raycast spring arm) + `engine/rig.ts` (matematika murni, dicek `rig.check.ts`)
- 2026-11-29 Kontrol HP: joystick nipplejs kiri (dorong penuh = lari), geser kanan = kamera, overlay portrait (Tailwind `portrait:`)
- 2026-11-29 `character/CharacterModel.tsx` + `public/models/` (char_male/female ~180 KB, anims 1,5 MB) dari Quaternius CC0, crossfade idle/walk/run

## Keputusan
- Rig & animasi: Quaternius UBC + UAL (CC0, skeleton UE-style 65 tulang) menggantikan Mixamo — tanpa login, boleh komersial. Outfit/item wajib di-skin ke skeleton ini.
- Konversi aset dengan gltf-transform (di luar proyek): WebP 512 px, tanpa normal map, meshopt — target HP. Detail `public/models/README.md`.
- Status kamera (`camState`) objek mutable di `engine/rig.ts`, bukan Zustand — dibaca tiap frame, tanpa re-render.
- Aturan kerja: item Todo dikerjakan tuntas tanpa konfirmasi per langkah; konfirmasi hanya untuk dependency, hapus, push, di luar Todo — user minta "sekali jalan".
- Vite + React 19 + TS standalone dulu; disesuaikan ke app Syndrome UKAI saat integrasi — versi React mengikuti, user konfirmasi tidak masalah.
- Tailwind v4 via `@tailwindcss/vite` — tanpa file config, setup minimal.
- Howler & dekoder Draco/Meshopt ditunda sampai ada audio/aset .glb — YAGNI.
- Scoring F0 di frontend bersifat sementara; tulis sebagai fungsi murni agar mudah dipindah ke server F1.
