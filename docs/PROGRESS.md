# Progres

<!-- Aturan update:
- Perbarui setiap selesai tugas. Maks ±80 baris.
- "Sekarang": handoff 1–5 baris. "Todo": checklist fase berjalan; centang saat selesai, ganti saat pindah fase.
- "Antrian": pekerjaan yang sudah disepakati/terbuka di luar Todo, urut prioritas.
- "Selesai": hanya yang terbaru, 1 baris/item + tanggal absolut. Lama → docs/log/YYYY-MM.md.
- Keputusan: docs/DECISIONS.md (1 baris + alasan).
-->

## Sekarang
- Status: **F0 9/9 Todo** — gate F0 (1 kasus konseling main sampai skor) tercapai di browser. Konseling = menu aksi terbuka (22 aksi, 5 kategori, termasuk pengecoh) + pasien NPC + asesor diam di tiap ruang; event log `dialog_choice` → `state/scoring.ts` → skor, GR, gagal kritis, rincian per aspek di layar akhir = `ui/ReportSheet.tsx` (lembar hasil bergaya dokumen game, kop logo Syndrome UKAI, stempel Kompeten/Perlu latihan; permintaan user, tidak perlu format resmi).
- Tambahan user: lembar hasil bergaya dokumen game (`ui/ReportSheet.tsx`); FPV/TPV (V / tombol HUD) + lompat (Spasi / tombol Lompat di HP); pilihan C/V/H di game tersimpan di localStorage (`osce-settings`) dan juga ada di Pengaturan.
- F3 UI prototipe (user 2026-11-29): skin terkunci (gembok + harga) di Karakter, menu Toko (`routes/ShopPanel.tsx`), saldo coin (`ui/CoinBadge.tsx`), top-up demo, tombol Coba (👁) memakaikan item terkunci di karakter 3D tanpa menyimpan (`loadoutStore.preview`, tidak dipersist; juga saat tile terkunci diklik di Karakter). Logika murni `state/shop.ts`, API tiruan `state/shopApi.ts` (localStorage `osce-shop-demo`, saldo awal 500) — ganti ke Flask `shop` di F3.
- Keputusan baru: menu aksi menggantikan dialog tree; chat AI tetap F5 (DECISIONS §Ujian, desain §Keputusan & §Model data).
- Setengah jadi: tombol Tas; jeda Esc; konter & rak polos; meja Racik/Distribusi belum ada (station 2–3 tanpa rubrik → skor "–").
- Langkah berikutnya: tanya user ⚑ push ke GitHub, lalu furnitur / validasi isi kasus & rubrik dengan mentor apoteker (isi kasus demam anak dan ambang global rating <50/65/80 + stempel Kompeten (rata-rata ≥65 & tanpa gagal kritis) masih tebakan).
- Cek cepat: `npm run build && npm run lint && for f in state/dialog state/scoring state/shop ui/arrowNav engine/rig engine/interaction state/examStore world/layout character/skinPixels; do node src/features/osce/$f.check.ts; done`
- Coba cepat: `npm run dev` → `/osce?cepat`; dev: `window.__osce.exam` / `window.__osce.dialog` (`.getState().start(scenario)`, `.ask(id)`).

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
2. Furnitur: konter & rak Konseling, meja Racik/Distribusi (posisi kursi ruang 2–3 menyesuaikan).
3. Jeda (Esc) + tombol Tas/inventori (desain §Kontrol).
4. Uji di perangkat nyata: joystick, tombol Interaksi, fullscreen/landscape, overlay portrait, fps HP menengah (target ≥30, grafis Rendah), suara bel.
5. Optimasi bundle: chunk 3D ±0,9–1,1 MB gzip (peringatan Vite >500 kB).
6. ⚑ Validasi isi kasus & rubrik demam anak + ambang global rating dengan mentor apoteker.
7. F1 (setelah gate F0): lihat desain §Fase 1; loadout & pengaturan pindah ke server.

## Belum diverifikasi
- Layout HP hanya dicek dengan jendela 844×327 di desktop (tanpa sentuhan): tombol Layar penuh, joystick, notch, dan fullscreen perlu dicoba di HP nyata.
- Tombol Lompat & FPV di HP nyata belum dicoba.
- Toko, Karakter, menu dicek di iframe 844×390 (bukan HP nyata, tanpa sentuhan).
- Posisi asesor (sudut belakang kanan tiap ruang) dan tab kategori menu aksi di HP belum dilihat langsung; skor hanya dicoba lewat `window.__osce`, belum dimainkan dengan berjalan + [E].
- Kursi di dalam ruang station belum dilihat langsung; posisi kursi ruang 2–3 sementara sampai furnitur Racik/Distribusi dibuat.
- Tampilan prompt [E], ringkasan, dialog keluar; sensitivitas kamera & volume bel (nilai baru) belum dicek langsung.
- Efek mendarat (squash) belum dilihat langsung (terlalu cepat untuk screenshot); layout menu/panel karakter di HP landscape kecil.
- Suara bel (tidak terdengar oleh tes otomatis); semua fitur sentuh di HP/tablet nyata; durasi loading di koneksi lambat; kecepatan putar kamera di touchpad nyata (`SENS`, `KEY_YAW`).

## Selesai (terbaru; lengkap di docs/log/2026-11.md)
- 2026-11-29 Pengaturan bergaya game + volume/sensitivitas/FPS (`48805ab`, `aa20827`); hapus file tak terpakai (`2a0faeb`)
- 2026-11-29 Logo lumpang & alu + favicon (`dd5c2c5`, `64d5bd7`); NPC + dialog lalu dicabut (`3c09451`, `300a22a`)
- 2026-11-29 Panel soal papan klip, kursi/etiket/lembar instruksi, layout HP & layar putar (`62306a3`, `4143186`, `de31ea2`, `7c81dd1`)
- 2026-11-29 Menu/karakter di scene + efek jatuh, 18 karakter, UI in-game & navigasi panah (`25b9eb3`…`4dfdacb`)
