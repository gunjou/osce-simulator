# Progres

<!-- Aturan update:
- Perbarui setiap selesai tugas. Maks ±80 baris.
- "Sekarang": handoff 1–5 baris. "Todo": checklist fase berjalan; centang saat selesai, ganti saat pindah fase.
- "Antrian": pekerjaan yang sudah disepakati/terbuka di luar Todo, urut prioritas.
- "Selesai": hanya yang terbaru, 1 baris/item + tanggal absolut. Lama → docs/log/YYYY-MM.md.
- Keputusan: docs/DECISIONS.md (1 baris + alasan).
-->

## Sekarang
- Status: F0 9/9 Todo + tambahan user sesi 30: **service tersendiri** (game di `/`, `/osce/*` → redirect), paket **10 station** blueprint UKAI-OSCE (gedung 2 baris, 1 berhadapan 10, jeda pindah 60 s), **semua station soal bisa dimainkan & dinilai** via menu aksi (pasien / meja kerja), furnitur per template, skor 0 bila tak dikerjakan. Rincian: `docs/log/2026-11.md` §30; mekanik: desain §Mekanik station.
- Setengah jadi: tombol Tas; jeda Esc; isian ketik Racik/Distribusi (F1); login/SSO service terpisah (F1).
- Deploy: live di https://osce.ukaisyndrome.id (VPS, Nginx sajikan `dist/` di folder clone); update = push lalu `./deploy.sh` di VPS — DEVELOPMENT §Deploy.
- Langkah persis berikutnya: tanya user pilih optimasi bundle (Antrian 3) / ⚑ CI deploy / Jeda+Tas. Semua kasus, rubrik, respons aksi (masih ada yang berbau umpan balik), ambang GR (<50/65/80) & Kompeten (≥65) = draf → ⚑ mentor.
- Cek cepat: `npm run build && npm run lint && for f in state/dialog state/scoring state/shop ui/arrowNav engine/rig engine/interaction state/examStore world/layout character/skinPixels; do node src/features/osce/$f.check.ts; done`
- Coba cepat: `npm run dev` → `/?cepat`; dev: `window.__osce.exam` / `.dialog` (`.getState().start(scenario)`, `.ask(id)`). Uji HP di desktop: DEVELOPMENT §Jebakan.

## Roadmap
1. [ ] F0 Prototipe — gate: 1 kasus konseling main sampai skor, PC & HP
2. [ ] F1 Game MVP — isian ketik Racik/Distribusi (menu aksi & gedung 9+1 sudah ada sejak F0), Latihan/Tryout, SSO service, backend `osce`, scoring server, loadout server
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
1. Jeda (Esc) + tombol Tas/inventori (desain §Kontrol).
2. Uji di perangkat nyata: joystick, tombol Interaksi, fullscreen/landscape, overlay portrait, fps HP menengah (target ≥30, grafis Rendah), suara bel.
3. Optimasi bundle: chunk `OscePlay` 3,4 MB (1,16 MB gzip) (peringatan Vite >500 kB).
4. ⚑ Validasi isi kasus & rubrik (9 kasus di `data/kasus-*.json`, instruksi 10 station) + ambang global rating dengan mentor apoteker.
5. ⚑ (opsional) GitHub Actions: deploy otomatis via SSH saat push `main` (butuh kunci deploy).
6. F1 (setelah gate F0): lihat desain §Fase 1; loadout & pengaturan pindah ke server.

## Belum diverifikasi
- HP: joystick disembunyikan selama menu aksi (pasien/meja) terbuka — belum dicoba di HP nyata.
- HP: tombol Lompat dihapus, lompat = ketuk dua kali area kanan (<300 ms, <40 px); tombol Interaksi digeser ke kanan. Belum dicoba di HP nyata; petunjuk HP (10 s pertama: "Geser untuk jalan", "Geser: putar kamera · Ketuk 2×: lompat") belum dilihat langsung.
- Multi-touch tombol (GameButton & Interaksi via `ui/tap.ts`, pointerup untuk sentuhan) sambil memegang joystick belum dicoba di HP nyata.
- Joystick HP kini statis & selalu terlihat (kiri bawah, permintaan user sesi 31): posisi vs tombol lain/notch dan sentuhan di luar lingkaran belum dicoba di HP nyata.
- Etiket pintu seragam (hanya "STATION n", tanpa judul/ikon template; permintaan user sesi 31) belum dilihat langsung di scene.
- `deploy.sh` belum dijalankan di VPS (hanya `bash -n`); izin baca www-data untuk `dist/` baru.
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
- 2026-11-29 Deploy VPS https://osce.ukaisyndrome.id (oleh user) + `deploy.sh` (`9ba964a`)
- 2026-11-29 Service tersendiri: game di `/`, `/osce/*` redirect (`41a636f`)
- 2026-11-29 Skor 0 untuk station tanpa aksi (`0dbe633`)
- 2026-11-29 Mekanik menu aksi semua station + 7 kasus meja (`62bc2bd`); furnitur per template (`062cf9b`)
- 2026-11-29 Kasus station 10 dispensing kaptopril (`0065b06`, `96e2fd9`)
- 2026-11-29 10 station blueprint + jeda (`1ab7e31`); gedung 2 baris (`400df10`); asesor skin I (`47cb651`)
- 2026-11-29 Konseling menu aksi + asesor + scoring rubrik + lembar hasil (`34745c1`, `52b2882`, `b7957ef`)
