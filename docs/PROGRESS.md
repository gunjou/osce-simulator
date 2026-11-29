# Progres

<!-- Aturan update:
- Perbarui setiap selesai tugas. Maks ±80 baris.
- "Sekarang": handoff 1–5 baris. "Todo": checklist fase berjalan; centang saat selesai, ganti saat pindah fase.
- "Antrian": pekerjaan yang sudah disepakati/terbuka di luar Todo, urut prioritas.
- "Selesai": hanya yang terbaru, 1 baris/item + tanggal absolut. Lama → docs/log/YYYY-MM.md.
- Keputusan: docs/DECISIONS.md (1 baris + alasan).
-->

## Sekarang
- Status: F0 berjalan (7/9 Todo). Bisa dimainkan: `/osce` = main menu bermerek di atas scene game (Karakter = panel kiri, karakter 3D jadi pratinjau; Mulai = jatuh ke lantai lalu main) (lorong + 3 station berpintu, panel soal, timer, bel, ringkasan). Station masih ruang kosong bertimer.
- Setengah jadi: tombol Tas (HP & Tab) menunggu inventori; jeda Esc belum; konter & rak Konseling masih balok polos.
- Langkah persis berikutnya: event log + scoring rubrik. Bahan sudah ada: `dialogStore.picked` (node, pilihan, tags) = event `dialog_choice`. Buat `state/scoring.ts` murni (aturan `count_tags`, `has_event`, `forbidden`, rumus skor desain §Model data) + rubrik contoh di JSON kasus, lalu layar hasil.
- Cek cepat: `npm run build && npm run lint && for f in state/dialog ui/arrowNav engine/rig engine/interaction state/examStore world/layout character/skinPixels; do node src/features/osce/$f.check.ts; done`
- Coba cepat: `npm run dev` → `/osce/play?cepat` (baca 5 s, station 20 s).

## Roadmap
1. [ ] F0 Prototipe — gate: 1 kasus konseling main sampai skor, PC & HP
2. [ ] F1 Game MVP — Racik, Distribusi, gedung 9+1 station, Latihan/Tryout, backend `osce`, scoring server, loadout server
3. [ ] F2 CMS & rilis — gate: Definisi selesai MVP (desain §Risiko)
4. [ ] F3 Toko & coin · 5. [ ] F4 Industri & optimasi · 6. [ ] F5 Pasien AI

## Todo (fase berjalan: 0 — Prototipe)
- [x] Setup R3F + Rapier + Zustand + Tailwind; feature folder + lazy route
- [x] Karakter blocky + skin apoteker + animasi idle/jalan/lari (+ kustomisasi wajah/kulit/hijab/celana)
- [x] Character controller third-person + kamera follow dengan collision dinding
- [x] Kontrol PC & HP (joystick + touch kamera), overlay landscape, fullscreen
- [x] Lorong + 3 pintu + ruang Konseling
- [x] Sistem interaksi ("[E]" + kamera interaksi), timer, bel, panel soal di pintu
- [x] (tambahan user) Menu & karakter di dalam scene game + efek jatuh saat mulai
- [x] (tambahan user) Main menu bergaya game + logo game; 18 karakter Kenney (wajah & pakaian bebas); semua pilihan karakter berupa tile bergambar
- [x] (tambahan user) UI in-game bergaya game (`ui/gameUi.tsx`: panel gelap, keycap, GameButton, GameDialog); panduan kontrol (H), Esc = menu/konfirmasi
- [x] (tambahan user) Kursi tiap station, lembar instruksi (pajangan) di samping pintu, etiket station per template (`world/Props.tsx`)
- [x] (tambahan user) Panel soal bergaya papan klip berlogo Syndrome (`ui/BriefBoard.tsx`)
- [x] (tambahan user) Layout HP landscape: varian `short:` (tinggi ≤500 px), jarak aman notch (`left-safe`/`right-safe`/`pl-safe`), tombol Layar penuh sejak main menu, dialog bisa digulir
- [x] (tambahan user) Tombol Layar penuh bergaya game (kilau) + layar "Putar perangkat" beranimasi (`ui/RotateHint.tsx`, tampil juga di menu)
- [x] (tambahan user) Pengaturan bergaya game (baris ◀ nilai ▶, slider volume & sensitivitas kamera, tampilkan FPS); Karakter & Pengaturan = panel samping seragam (`ui/SidePanel.tsx`), kepala & tombol Simpan tetap, isi bergulir (HP)
- [x] (tambahan user) Layar loading bergaya game: logo game, panel tips + progres di bawah
- [x] (tambahan user) Navigasi ala game (`useArrowNav`): panah + Enter + Esc, hover = fokus — main menu, panel Karakter, Pengaturan; jatuh: kamera di bawah plafon + badan tergencet saat mendarat
- [x] (tambahan user) Tema landing, tekstur dunia, loading bermaskot, main menu, pengaturan
- [x] NPC pasien + dialog tree dari JSON lokal (`data/kasus-demam-anak.json`, `state/dialog.ts`, `ui/DialogPanel.tsx`) — NPC dicabut sementara atas permintaan user (belum dibutuhkan); `world/Patient.tsx` ada di commit 3c09451
- [ ] Event log + scoring rubrik di frontend (sementara) + layar hasil skor

## Antrian (urut prioritas; konfirmasi user bila ditandai ⚑)
1. NPC pasien + dialog (Todo) — sekaligus rapikan konter & rak Konseling.
2. Event log + scoring rubrik + layar hasil (Todo) — fungsi murni + check; aturan desain §Model data (`count_tags`, `has_event`, ...).
3. ⚑ Hapus file tak terpakai: `public/models/blocky/Textures/texture-apoteker-{wanita,hijab}.png`, `tools/skins-wanita.mjs` (digantikan `composeSkin`).
4. ⚑ Hubungkan remote GitHub + push (repo baru lokal).
5. Jeda (Esc) + tombol Tas/inventori (desain §Kontrol).
6. Uji di perangkat nyata: joystick, tombol Interaksi, fullscreen/landscape, overlay portrait, fps HP menengah (target ≥30, grafis Rendah), suara bel.
7. Optimasi bundle: chunk 3D ±0,9–1,1 MB gzip (peringatan Vite >500 kB).
8. F1 (setelah gate F0): lihat desain §Fase 1; loadout & pengaturan pindah ke server.

## Belum diverifikasi
- Dialog pasien di HP (tombol pilihan tanpa angka, panel bawah) belum dicoba di perangkat nyata. Uji cepat dev: start station lalu teleport pemain ke pasien via `window.__osce.world` (lihat log).
- Layout HP hanya dicek dengan jendela 844×327 di desktop (tanpa sentuhan): tombol Layar penuh, joystick, notch, dan fullscreen perlu dicoba di HP nyata.
- Kursi di dalam ruang station belum dilihat langsung; posisi kursi ruang 2–3 sementara sampai furnitur Racik/Distribusi dibuat.
- Tampilan baru prompt [E], ringkasan, dan dialog keluar belum dilihat di browser. Uji cepat (dev): `window.__osce.exam.getState().openBrief(Date.now())` membuka panel soal tanpa berjalan.
- Efek mendarat (squash) belum dilihat langsung (terlalu cepat untuk screenshot); layout menu/panel karakter di HP landscape kecil.
- Suara bel (tidak terdengar oleh tes otomatis); semua fitur sentuh di HP/tablet nyata; durasi loading di koneksi lambat; kecepatan putar kamera di touchpad nyata (`SENS`, `KEY_YAW`).

## Selesai (terbaru; lengkap di docs/log/2026-11.md)
- 2026-11-29 Main menu + buat karakter (komposisi atlas runtime) + pengaturan + tombol Menu (`bbb02b7`)
- 2026-11-29 Loading bermaskot, minimal 4,5 s (`bccb3af`, `2259ecc`)
- 2026-11-29 Tekstur prosedural lantai/dinding, plafon, pencahayaan (`80e5d43`)
- 2026-11-29 Tema landing Syndrome (`fde8a21`); fullscreen HP (`0a03a99`); anti-nyangkut (`ca4cc0c`)
- 2026-11-29 Dokumentasi serah terima: `docs/log/2026-11.md`, `docs/DECISIONS.md`, antrian, jebakan teknis
