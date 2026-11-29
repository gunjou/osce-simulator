# Progres

<!-- Aturan update:
- Perbarui setiap selesai tugas. Maks ±80 baris.
- "Sekarang": handoff 1–5 baris. "Todo": checklist fase berjalan; centang saat selesai, ganti saat pindah fase.
- "Antrian": pekerjaan yang sudah disepakati/terbuka di luar Todo, urut prioritas.
- "Selesai": hanya yang terbaru, 1 baris/item + tanggal absolut. Lama → docs/log/YYYY-MM.md.
- Keputusan: docs/DECISIONS.md (1 baris + alasan).
-->

## Sekarang
- Status: **F0 9/9 Todo**; gate F0 tercapai di PC (konseling → skor), HP baru dicek di iframe 844×390 + sentuh tiruan. Ditambah atas permintaan user: FPV/TPV + lompat, pengaturan persist, lembar hasil bergaya dokumen, UI toko/coin prototipe (API tiruan). Rincian & file: `docs/log/2026-11.md` §29.
- Baru: paket 10 station (3 Pembuatan placeholder, 2 Distribusi, Istirahat, 4 Pelayanan) + hitung mundur jeda pindah station 60 s — DECISIONS §Ujian.
- Mekanik semua station = menu aksi (pasien / meja kerja), 9 kasus berrubrik — desain §Mekanik station.
- Setengah jadi: tombol Tas; jeda Esc; isian ketik Racik/Distribusi (F1); semua station soal berrubrik.
- Langkah persis berikutnya: tanya user ⚑ push GitHub (Antrian 1), lalu furnitur. Isi kasus, rubrik, ambang GR (<50/65/80) & stempel Kompeten (≥65, tanpa gagal kritis) masih tebakan → ⚑ mentor.
- Cek cepat: `npm run build && npm run lint && for f in state/dialog state/scoring state/shop ui/arrowNav engine/rig engine/interaction state/examStore world/layout character/skinPixels; do node src/features/osce/$f.check.ts; done`
- Coba cepat: `npm run dev` → `/osce?cepat`; dev: `window.__osce.exam` / `.dialog` (`.getState().start(scenario)`, `.ask(id)`). Uji HP di desktop: DEVELOPMENT §Jebakan.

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
- [x] NPC pasien + percakapan dari JSON lokal (NPC dipulihkan; dialog tree diganti menu aksi)
- [x] Event log + scoring rubrik di frontend (sementara) + layar hasil skor — Konseling jadi menu aksi terbuka + asesor diam (permintaan user)

## Antrian (urut prioritas; konfirmasi user bila ditandai ⚑)
1. ⚑ Hubungkan remote GitHub + push (repo baru lokal).
2. ⚑ Skor station tanpa aksi >0 karena aturan `forbidden` (DECISIONS §Ujian) — putuskan dengan user/mentor.
3. Jeda (Esc) + tombol Tas/inventori (desain §Kontrol).
4. Uji di perangkat nyata: joystick, tombol Interaksi, fullscreen/landscape, overlay portrait, fps HP menengah (target ≥30, grafis Rendah), suara bel.
5. Optimasi bundle: chunk 3D ±0,9–1,1 MB gzip (peringatan Vite >500 kB).
6. ⚑ Validasi isi kasus & rubrik (9 kasus di `data/kasus-*.json`, instruksi 10 station) + ambang global rating dengan mentor apoteker.
7. F1 (setelah gate F0): lihat desain §Fase 1; loadout & pengaturan pindah ke server.

## Belum diverifikasi
- Meja kerja dicoba hanya di station 9 (Racik); kamera meja & prompt di station 1–5, 8 belum dilihat langsung.
- Gedung 2 baris (±44×26 m): bayangan satu shadow map, fps HP dengan 10 ruang; collider ruang selatan (diputar) hanya dicek visual; jeda habis saat pemain jauh dari pintu (kamera melompat ke pintu) belum dicoba dimainkan.
- Layout HP hanya dicek dengan jendela 844×327 di desktop (tanpa sentuhan): tombol Layar penuh, joystick, notch, dan fullscreen perlu dicoba di HP nyata.
- Tombol Lompat & FPV di HP nyata belum dicoba.
- Toko, Karakter, menu dicek di iframe 844×390 (bukan HP nyata, tanpa sentuhan).
- Posisi asesor (sudut belakang kanan tiap ruang) dan tab kategori menu aksi di HP belum dilihat langsung; skor hanya dicoba lewat `window.__osce`, belum dimainkan dengan berjalan + [E].
- Furnitur Pembuatan & Istirahat belum dilihat langsung (Racik/Distribusi sekilas via teleport); tabrakan dengan furnitur belum dicoba berjalan.
- Tampilan prompt [E], ringkasan, dialog keluar; sensitivitas kamera & volume bel (nilai baru) belum dicek langsung.
- Efek mendarat (squash) belum dilihat langsung (terlalu cepat untuk screenshot); layout menu/panel karakter di HP landscape kecil.
- Suara bel (tidak terdengar oleh tes otomatis); semua fitur sentuh di HP/tablet nyata; durasi loading di koneksi lambat; kecepatan putar kamera di touchpad nyata (`SENS`, `KEY_YAW`).

## Selesai (terbaru; lengkap di docs/log/2026-11.md)
- 2026-11-29 Mekanik menu aksi untuk semua station + 7 kasus baru (meja racik/administrasi/lab)
- 2026-11-29 Furnitur per template: Racik, Distribusi, Pembuatan, Istirahat (`world/Building.tsx`)
- 2026-11-29 Kasus station 10: dispensing kaptopril + ESO batuk (`data/kasus-batuk-kaptopril.json`)
- 2026-11-29 Gedung 2 baris, lorong lebar, station 1 berhadapan 10
- 2026-11-29 10 station sesuai blueprint UKAI-OSCE + jeda pindah station; asesor skin I
- 2026-11-29 Konseling menu aksi + asesor + scoring rubrik + lembar hasil (`34745c1`, `52b2882`, `b7957ef`)
- 2026-11-29 FPV/TPV + lompat + pengaturan persist (`167c818`, `2c35d81`, `b3a1897`); tangan FPV dibatalkan (`212469a`)
- 2026-11-29 Toko/coin prototipe + coba item + peringatan Simpan (`22bc7e4`, `25fd92d`, `667c5c6`, `373117d`)
- 2026-11-29 HUD HP: tombol ikon, Interaksi bergeser + label (`4c198aa`)
