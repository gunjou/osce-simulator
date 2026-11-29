# Keputusan yang berlaku

Satu baris: keputusan — alasan. Hapus bila tidak berlaku lagi. Kronologi & eksperimen gagal: `docs/log/`.
Keputusan produk/desain besar tetap di dokumen desain §Keputusan desain (ubah di sana dulu).

## Proyek & cara kerja
- Vite + React 19 + TS standalone dulu; disesuaikan ke app Syndrome UKAI saat integrasi — user: versi React mengikuti.
- Item Todo dikerjakan tuntas tanpa konfirmasi per langkah; konfirmasi untuk dependency baru, hapus file/data, push, di luar Todo — user minta "sekali jalan".
- Tailwind v4 via `@tailwindcss/vite`, tanpa file config — setup minimal.
- Howler & dekoder Draco ditunda sampai perlu — YAGNI (bel = Web Audio sintesis).
- Logika murni dipisah ke file `.ts` + `*.check.ts` (node, tanpa test runner) — cepat dicek tanpa browser.

## Karakter
- Kenney Blocky Characters 2.0 (CC0, gaya Roblox) — user minta blocky gratis; Quaternius dibuang (tanpa outfit).
- Kosmetik = tekstur atlas 1024 px, bukan mesh per item; aksesori menonjol nanti = mesh kecil di node bagian tubuh (rigid).
- Semua 18 karakter Kenney bisa dipakai (permintaan user): wajah (kepala) & pakaian (badan) dipilih bebas dan boleh dipadu; jas apoteker tetap default. Wajah non-manusia (robot/zombi/orc/topeng) = warna kulit & hijab nonaktif. Recolor celana hanya mengenai celana gelap.
- Teks di atas latar/kartu kuning (accent) = putih + bayangan tipis accent-dark (permintaan user; kontras putih-kuning rendah, bayangan menjaga keterbacaan). Penanda ▶ di main menu dihapus agar tidak rancu dengan ikon Play "Mulai Latihan".
- Logo game = SVG `ui/GameLogo.tsx` (lumpang & alu + kapsul = simbol farmasi, emblem Syndrome di badan lumpang + wordmark OSCE + pita SIMULATOR; perisai ditolak user: terkesan game polisi), warna dari token tema.
- Kustomisasi = komposisi atlas di browser (kepala skin Kenney + badan jas apoteker, recolor kulit/hijab/celana) — tanpa file per kombinasi.
- Loadout & pengaturan di localStorage (zustand `persist`) sampai API `char_loadout` (F1).
- Main menu & pembuat karakter = overlay di atas scene game (permintaan user): karakter 3D di lorong jadi pratinjau langsung; Mulai = karakter dijatuhkan 6 m ke lantai lalu langsung main. Halaman `/osce/karakter` dihapus.
- Skala: karakter 1,6 m (bahu ±0,64 m) → pintu ≥2 m, lorong ≥6 m, ruang station 8×8 m — ukuran nyata terasa sempit untuk blocky + TPV.
- Animasi dipilih dari kecepatan nyata setelah tabrakan (`gaitFor`), laju klip = kecepatan / kecepatan klip — kaki tidak meluncur, menabrak = berdiri.

## Kontrol & kamera
- PC: panah = jalan, WASD/tahan klik + geser = kamera, scroll = zoom, E = interaksi, C = mode kamera — pilihan user; tanpa pointer lock (sulit di touchpad).
- Mode kamera Ikuti default (bisa Bebas); mengalah 1 s setelah input manual, tidak berbalik saat jalan ke arah kamera.
- HP: kiri = joystick (dorong penuh = lari), kanan = geser kamera; fullscreen pada sentuhan pertama (browser wajib gestur); iPhone = Add to Home Screen.
- `camState` objek mutable di `engine/rig.ts`, bukan Zustand — dibaca tiap frame tanpa re-render. Kamera interaksi = `camState.shot`.

## Fisika
- Collider dinding = kotak biasa. Silinder (macet total) & RoundCuboid (tak bisa menjauh dari dinding) bermasalah dengan KCC Rapier 0.19.
- KCC: offset 0,05, tanpa autostep, snap-to-ground; fallback arah ±25/50/75° bila gerak tertahan di sudut.
- Collider pintu hanya aktif saat tertutup; pintu station selesai tetap terbuka selama pemain di ruang/ambang — agar tidak terjepit/terkurung.

- FPV/TPV (V) + lompat (Spasi, ±0,9 m) — user 2026-11-29. FPV: kamera di mata (1,42 m) +0,12 m ke depan, hanya kepala disembunyikan (badan, tangan, kaki terlihat berayun), badan menghadap arah pandang, kamera-ikuti tetap jalan (C), zoom nonaktif, pitch ±75°, W/S terbalik dari TPV (W = mendongak). Lompat di bawah ambang pintu (2,6 m) aman; plafon tanpa collider.

- Toggle in-game C (ikuti), V (FPV), H (panel kontrol) = pengaturan tersimpan (`osce-settings`), bukan state sesi — user 2026-11-29. `tampilKontrol` null = otomatis.

- Dokumen (lembar soal & hasil) di layar kecil diskala seragam lewat CSS `zoom` (`ui/useFitScale.ts`, min 0,6 lalu gulir), bukan ukuran `short:` per elemen — user 2026-11-29: tetap proporsional. `zoom` butuh Firefox ≥126.

## Dunia & tampilan
- Gedung = data (`world/layout.ts`), bukan model .glb. Sejak 2026-11-29 (user): 10 ruang dalam 2 baris mengapit lorong lebar 10 m — 1–5 di utara, 6–10 di selatan berurutan balik (1 berhadapan 10). Isi ruang ditulis dalam koordinat lokal (`roomPt`), baris selatan diputar 180°; template tiap ruang dari paket ujian.
- Tekstur dunia prosedural (canvas), warna dari `world/palette.ts` — tanpa aset gambar. Dinding penuh harus setinggi `WALL_H` (tekstur dipetakan ke tinggi).
- Gaya visual mengikuti `../v2-landing-ukaisyndrome` (token disalin, bukan paket bersama) — satu merek; sinkronkan manual.
- Grafis Rendah = tanpa bayangan + dpr 1 (untuk HP).

## Ujian
- Konseling = menu aksi terbuka (bukan dialog tree pilihan 2 opsi) + asesor diam di tiap ruang — user 2026-11-29, mengikuti OSCE asli (pasien standar hanya menjawab yang ditanya, asesor mengamati). Chat AI (F5) tetap rencana pengembangan, memakai tag & rubrik yang sama.
- Logika ujian di store Zustand vanilla (`examStore`) murni; efek samping (bel, kamera) lewat `subscribe` di `examEffects.ts`.
- Isi soal F0 = data lokal contoh (`data/demoExam.ts`), belum divalidasi mentor/apoteker.
- Scoring F0 (nanti) di frontend sementara; tulis sebagai fungsi murni agar mudah dipindah ke server F1.
- Service tersendiri dulu (user 2026-11-29): game di `/` (`/play` alias), `/osce/*` lama di-redirect (query ikut). Integrasi nanti = Syndrome UKAI me-redirect `/osce` ke URL service ini (login lewat SSO/token, dirancang saat F1). Folder `features/osce` dipertahankan agar mudah dipindah lagi.
- Paket 10 station (user 2026-11-29, Blueprint UKAI-OSCE 2017): 1–3 Pembuatan (placeholder, template Industri tetap F4), 4–5 Distribusi, 6 Istirahat (di tengah sirkuit; OSCE asli berotasi, tak ada urutan baku), 7–10 Pelayanan. Waktu tetap 10 menit/station (blueprint: 8 menit efektif) — pilihan user.
- Semua template memakai mesin menu aksi yang sama (user 2026-11-29): Konseling dengan `pasien`, Racik/Distribusi/Pembuatan dengan `meja` (titik [E] di meja kerja, `BENCH_LOCAL`). Respons aksi netral (tanpa "benar/salah") agar tidak membocorkan kunci. Isian ketik Racik/Distribusi ditunda ke F1. Rincian: desain §Mekanik station.
- Item rubrik `forbidden` hanya bernilai bila ada item lain yang mendapat skor >0 (user 2026-11-29): station tanpa aksi / hanya aksi penutup = skor 0 dan gagal kritis. Sebelumnya "tidak berbuat salah" memberi skor ±27 walau tidak mengerjakan apa pun.
- Jeda pindah station 60 s dengan hitung mundur; habis = waktu baca station berikutnya dimulai otomatis di mana pun pemain berada (meniru bel rotasi).
- Layar loading tampil minimal 4,5 s agar 1 tips terbaca — permintaan user.

## Toko & coin (prototipe)
- F3 UI dimajukan (user 2026-11-29): skin terkunci + Toko + saldo coin + top-up **demo tanpa pembayaran**. Semua lewat `state/shopApi.ts` (API tiruan, localStorage `osce-shop-demo`) agar nanti tinggal diganti endpoint Flask `shop`; saldo di browser hanya demo, server tetap sumber kebenaran.
- Gratis = skin basic: jas apoteker + beberapa wajah/pakaian manusia; warna kulit, hijab, celana tetap gratis. Lainnya 150 coin (manusia) / 300 coin (robot, zombi, dll.). Saldo awal demo 500.
