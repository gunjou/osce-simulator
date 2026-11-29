# Progres

<!-- Aturan update:
- Perbarui setiap selesai tugas. Maks ±80 baris.
- "Sekarang": handoff 1–5 baris. "Todo": checklist fase berjalan; centang saat selesai, ganti saat pindah fase.
- "Antrian": pekerjaan yang sudah disepakati/terbuka di luar Todo, urut prioritas.
- "Selesai": hanya yang terbaru, 1 baris/item + tanggal absolut. Lama → docs/log/YYYY-MM.md.
- Keputusan: docs/DECISIONS.md (1 baris + alasan).
-->

## Sekarang
- Status: F0 8/9 Todo. `/osce` = main menu di atas scene → Mulai (karakter jatuh) → lorong 3 station berpintu, panel soal papan klip, timer, bel, ringkasan. Station masih ruang kosong bertimer; NPC pasien dicabut sementara.
- Setengah jadi: tombol Tas menunggu inventori; jeda Esc = konfirmasi keluar saja; konter & rak Konseling balok polos; meja Racik/Distribusi belum ada.
- Langkah persis berikutnya: event log + scoring rubrik. ⚠ Gate F0 butuh 1 kasus konseling main sampai skor — tanpa NPC tak ada `dialog_choice`; tanyakan user: pulihkan NPC atau skor dari event lain dulu. Lalu `state/scoring.ts` murni (`count_tags`, `has_event`, `forbidden`, rumus desain §Model data) + rubrik di JSON kasus + layar hasil.
- Cek cepat: `npm run build && npm run lint && for f in state/dialog ui/arrowNav engine/rig engine/interaction state/examStore world/layout character/skinPixels; do node src/features/osce/$f.check.ts; done`
- Coba cepat: `npm run dev` → `/osce?cepat` (baca 5 s, station 20 s); dev: `window.__osce.exam.getState().openBrief(Date.now())` membuka panel soal.

## Roadmap
1. [ ] F0 Prototipe — gate: 1 kasus konseling main sampai skor, PC & HP
2. [ ] F1 Game MVP — Racik, Distribusi, gedung 9+1 station, Latihan/Tryout, backend `osce`, scoring server, loadout server
3. [ ] F2 CMS & rilis — gate: Definisi selesai MVP (desain §Risiko)
4. [ ] F3 Toko & coin · 5. [ ] F4 Industri & optimasi · 6. [ ] F5 Pasien AI

## Todo (fase berjalan: 0 — Prototipe)
- [x] Setup R3F + Rapier + Zustand + Tailwind; feature folder + lazy route
- [x] Karakter blocky + animasi; kustomisasi 18 karakter Kenney (wajah & pakaian bebas, kulit, hijab, celana)
- [x] Character controller third-person + kamera follow dengan collision dinding
- [x] Kontrol PC & HP (joystick + touch kamera), overlay landscape, fullscreen
- [x] Lorong + 3 pintu + ruang Konseling (+ kursi, etiket per template, lembar instruksi)
- [x] Sistem interaksi ("[E]" + kamera interaksi), timer, bel, panel soal di pintu
- [x] (tambahan user) Tampilan game profesional: menu/karakter/pengaturan di scene, logo lumpang & alu, UI in-game, navigasi panah, layout HP — rincian `docs/log/2026-11.md` §22
- [x] NPC pasien + dialog tree dari JSON lokal — NPC dicabut sementara atas permintaan user (pulihkan `world/Patient.tsx` dari `3c09451`); data & logika dialog tetap
- [ ] Event log + scoring rubrik di frontend (sementara) + layar hasil skor

## Antrian (urut prioritas; konfirmasi user bila ditandai ⚑)
1. Event log + scoring rubrik + layar hasil (Todo) — fungsi murni + check; aturan desain §Model data (`count_tags`, `has_event`, ...).
2. ⚑ Hubungkan remote GitHub + push (repo baru lokal).
3. Furnitur: konter & rak Konseling, meja Racik/Distribusi (posisi kursi ruang 2–3 menyesuaikan).
4. Jeda (Esc) + tombol Tas/inventori (desain §Kontrol).
5. Uji di perangkat nyata: joystick, tombol Interaksi, fullscreen/landscape, overlay portrait, fps HP menengah (target ≥30, grafis Rendah), suara bel.
6. Optimasi bundle: chunk 3D ±0,9–1,1 MB gzip (peringatan Vite >500 kB).
7. F1 (setelah gate F0): lihat desain §Fase 1; loadout & pengaturan pindah ke server.

## Belum diverifikasi
- Layout HP hanya dicek dengan jendela 844×327 di desktop (tanpa sentuhan): tombol Layar penuh, joystick, notch, dan fullscreen perlu dicoba di HP nyata.
- Kursi di dalam ruang station belum dilihat langsung; posisi kursi ruang 2–3 sementara sampai furnitur Racik/Distribusi dibuat.
- Tampilan prompt [E], ringkasan, dialog keluar; sensitivitas kamera & volume bel (nilai baru) belum dicek langsung.
- Efek mendarat (squash) belum dilihat langsung (terlalu cepat untuk screenshot); layout menu/panel karakter di HP landscape kecil.
- Suara bel (tidak terdengar oleh tes otomatis); semua fitur sentuh di HP/tablet nyata; durasi loading di koneksi lambat; kecepatan putar kamera di touchpad nyata (`SENS`, `KEY_YAW`).

## Selesai (terbaru; lengkap di docs/log/2026-11.md)
- 2026-11-29 Pengaturan bergaya game + volume/sensitivitas/FPS (`48805ab`, `aa20827`); hapus file tak terpakai (`2a0faeb`)
- 2026-11-29 Logo lumpang & alu + favicon (`dd5c2c5`, `64d5bd7`); NPC + dialog lalu dicabut (`3c09451`, `300a22a`)
- 2026-11-29 Panel soal papan klip, kursi/etiket/lembar instruksi, layout HP & layar putar (`62306a3`, `4143186`, `de31ea2`, `7c81dd1`)
- 2026-11-29 Menu/karakter di scene + efek jatuh, 18 karakter, UI in-game & navigasi panah (`25b9eb3`…`4dfdacb`)
