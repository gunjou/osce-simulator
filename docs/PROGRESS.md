# Progres

<!-- Aturan update:
- Perbarui setiap selesai tugas. Maks ±80 baris.
- "Sekarang": handoff 1–5 baris. "Todo": checklist fase berjalan; centang saat selesai, ganti saat pindah fase.
- "Selesai": hanya fase berjalan, 1 baris/item + tanggal absolut.
- Fase selesai atau file > 80 baris: pindahkan item lama ke docs/log/YYYY-MM.md.
- "Keputusan": hanya yang berlaku ke depan, 1 baris + alasan.
-->

## Sekarang
- Status: F0 berjalan. Main menu `/osce` (Latihan, Karakter, Pengaturan; Tryout/Riwayat/Toko = Segera), buat karakter `/osce/karakter` (wajah, kulit, hijab, celana; disimpan localStorage), game `/osce/play` memakai karakter tersimpan.
- Setengah jadi: tombol Tas (HP & Tab di PC) menunggu inventori; Esc/jeda belum; isi station (NPC, rak, form) belum ada — station masih ruang kosong bertimer.
- Langkah persis berikutnya: NPC pasien di ruang Konseling + dialog tree dari JSON lokal (pakai `<Interactable>` + `camState.shot`); rapikan konter & rak.
- Cek cepat kondisi: `npm run build && npm run lint && for f in engine/rig engine/interaction state/examStore world/layout character/skinPixels; do node src/features/osce/$f.check.ts; done`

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
- [x] Karakter blocky + skin jas apoteker (pria, wanita, hijab) + animasi idle/jalan/lari (Kenney Blocky)
- [x] Character controller third-person + kamera follow dengan collision dinding
- [x] Kontrol PC & HP (joystick + touch kamera), overlay landscape
- [x] Lorong low-poly + 3 pintu + 1 ruang Konseling (≥5×5 m)
- [x] Sistem interaksi ("[E]" + kamera interaksi), timer, bel, panel soal di pintu
- [ ] NPC pasien + dialog tree dari JSON lokal
- [ ] Event log + scoring rubrik di frontend (sementara) + layar hasil sederhana

## Selesai (fase berjalan)
- 2026-11-29 Init project Vite React-TS + library 3D/state/UI; dokumentasi konteks (CLAUDE.md, docs/, .claude hooks)
- 2026-11-29 Feature folder `src/features/osce/` + lazy route `/osce/play` (chunk 3D terpisah)
- 2026-11-29 PlayerController (Rapier KinematicCharacterController) + ThirdPersonCamera (raycast spring arm) + `engine/rig.ts` (matematika murni, dicek `rig.check.ts`)
- 2026-11-29 Kontrol HP: joystick nipplejs kiri (dorong penuh = lari), geser kanan = kamera, overlay portrait (Tailwind `portrait:`)
- 2026-11-29 Karakter Kenney Blocky (CC0): `character/CharacterModel.tsx`, skin = tekstur atlas; `texture-apoteker.png` hasil recolor skin q (`tools/labcoat.mjs`)
- 2026-11-29 Skin `apoteker-wanita` & `apoteker-hijab` (`tools/skins-wanita.mjs`); dokumen desain rev. 3; aset Quaternius dibersihkan
- 2026-11-29 `world/layout.ts` (data gedung + `wallX` berpintu, dicek `layout.check.ts`) + `world/Building.tsx` (lantai berwarna per template, papan canvas, furnitur Konseling)
- 2026-11-29 Skala dunia disesuaikan: karakter 1,6 m (kapsul ikut), pintu 2 m, lorong 6 m, ruang 8×8 m, dinding 3,5 m
- 2026-11-29 Gaya jalan: percepatan halus, laju animasi = kecepatan nyata / kecepatan klip (kaki tidak meluncur), jalan 2,8 & lari 5,2 m/s; karakter disembunyikan bila lengan kamera < 0,9 m
- 2026-11-29 Kamera PC tanpa pointer lock: tahan klik + geser (mouse/touchpad) dan tombol panah (← → putar, ↑ ↓ sudut); WASD khusus gerak (lalu ditukar: panah jalan, WASD kamera)
- 2026-11-29 Mode kamera Ikuti (default) / Bebas: tombol pojok kanan atas atau C; `followYaw` mengalah 1 s setelah input kamera manual, tidak berbalik saat jalan ke arah kamera
- 2026-11-29 Interaksi & alur station: `engine/interaction.ts` + `<Interactable>`, `state/examStore.ts` (fase roam/reading/active/finished, dicek), `world/Door.tsx` (pintu geser kinematic + panah), `ui/Hud.tsx` (timer, prompt E / tombol HP, panel soal, ringkasan), bel Web Audio
- 2026-11-29 Anti-nyangkut: offset KCC 0,05 tanpa autostep, collider pintu nonaktif saat terbuka, pintu tak menutup selama pemain di ambang, fallback arah ±25/50/75° saat gerak tertahan di sudut tajam; list kusen visual
- 2026-11-29 Layar penuh di HP/tablet: sentuhan pertama → fullscreen + kunci landscape (Android), tombol "Layar penuh" bila keluar (`ui/Fullscreen.tsx`); meta standalone untuk iPhone (Home Screen)
- 2026-11-29 Tema Syndrome dari landing: token warna, Plus Jakarta Sans, lucide-react, logo/favicon/manifest; HUD, panel soal (etiket), ringkasan (stempel), overlay portrait, dunia 3D (`world/palette.ts`)
- 2026-11-29 Realisme: tekstur prosedural canvas (`world/textures.ts`) — ubin lantai 60 cm + nat, dinding dua warna (plint, panel bawah, list kuning); plafon + lampu panel; hemisphere light + bayangan 2048 meliputi gedung
- 2026-11-29 Layar loading bermaskot (`ui/LoadingScreen.tsx`, `components/ui/Mascot.tsx` port dari landing): tahap unduh chunk 3D (Suspense) → tahap aset (`useProgress`) → pudar saat karakter tampil (`engine/ready.ts`); tips bergilir; tampil minimal 4,5 s (`MIN_MS`) agar 1 tips terbaca
- 2026-11-29 Main menu + buat karakter + pengaturan (grafis tinggi/rendah, suara bel, kamera awal; `state/settings.ts`); skin digabung runtime dari atlas (`character/composeSkin.ts`, piksel murni `skinPixels.ts` + check); tombol Menu di game dengan konfirmasi

## Keputusan
- Kustomisasi = komposisi atlas di browser (kepala dari skin Kenney + badan jas apoteker, recolor kulit/hijab/celana), bukan file per kombinasi. Loadout & pengaturan di localStorage (zustand `persist`) sampai API `char_loadout` (F1).
- Tekstur dunia dibuat prosedural (canvas) — tanpa aset gambar/unduhan, file tetap kecil, warna ikut palet merek. Tekstur dinding dipetakan ke tinggi, jadi semua dinding penuh harus setinggi `WALL_H`.
- Gaya visual mengikuti `v2-landing-ukaisyndrome` (token disalin, bukan paket bersama) — satu merek; sinkronkan manual bila landing berubah.
- Fullscreen dipicu sentuhan pertama (browser mewajibkan gestur). iPhone Safari tak mendukung Fullscreen API halaman → jalur iPhone = Add to Home Screen (meta standalone).
- Collider dinding tetap kotak biasa. Silinder (macet total) dan RoundCuboid (tak bisa menjauh dari dinding) bermasalah dengan character controller Rapier 0.19; sudut tajam ditangani fallback arah di `PlayerController`.
- Logika ujian di store Zustand vanilla (`examStore`), efek samping (bel, kamera) lewat `subscribe` di `examEffects.ts` — store tetap murni & bisa dites node.
- Pintu station selesai tetap terbuka selama pemain di dalam ruang, terkunci setelah keluar — agar pemain tidak terkurung saat bel habis.
- Kontrol PC (pilihan user): panah = jalan, WASD/drag = kamera, mode kamera Ikuti default; bukan pointer lock (sulit di touchpad). HP tetap kiri = joystick, kanan = geser kamera. E dicadangkan untuk interaksi.
- Animasi dipilih dari kecepatan nyata setelah tabrakan (`gaitFor` di `engine/rig.ts`), bukan dari tombol — menabrak dinding = berdiri, langkah sinkron.
- Skala: karakter blocky 1,6 m (bahu ±0,64 m) → pintu ≥2 m, lorong ≥6 m, ruang station 8×8 m — ukuran 'nyata' terasa sempit untuk proporsi blocky + kamera TPV.
- Gedung didefinisikan sebagai data (`world/layout.ts`), bukan model .glb — mudah diubah ke 9 station di F1; papan nomor pakai canvas 2D (tanpa font CDN).
- Karakter: Kenney Blocky Characters 2.0 (CC0, gaya Roblox) menggantikan Quaternius — user minta blocky gratis. 1 model rigid + 27 animasi; kosmetik = tekstur atlas 1024 px, bukan mesh per item.
- Skin baru dibuat dengan melukis/recolor atlas 2D (tanpa Blender). Detail `public/models/README.md`.
- Status kamera (`camState`) objek mutable di `engine/rig.ts`, bukan Zustand — dibaca tiap frame, tanpa re-render.
- Aturan kerja: item Todo dikerjakan tuntas tanpa konfirmasi per langkah; konfirmasi hanya untuk dependency, hapus, push, di luar Todo — user minta "sekali jalan".
- Vite + React 19 + TS standalone dulu; disesuaikan ke app Syndrome UKAI saat integrasi — versi React mengikuti, user konfirmasi tidak masalah.
- Tailwind v4 via `@tailwindcss/vite` — tanpa file config, setup minimal.
- Howler & dekoder Draco/Meshopt ditunda sampai ada audio/aset .glb — YAGNI.
- Scoring F0 di frontend bersifat sementara; tulis sebagai fungsi murni agar mudah dipindah ke server F1.
