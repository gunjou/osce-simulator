# OSCE Apoteker 3D Simulator — web game 3D (React + R3F + Rapier + Tailwind)

Simulator ujian UKAI-OSCE apoteker berbasis web (PC & HP, landscape), third-person, untuk Syndrome UKAI; sementara berjalan sebagai **service tersendiri** (game di `/`), nanti Syndrome UKAI me-redirect `/osce` ke service ini. Desain lengkap: `OSCE-Apoteker-3D-Simulator.md`.

## Visi & prinsip
- **Masalah**: peserta UKAI butuh latihan alur + tekanan waktu OSCE kapan saja; mentor butuh tambah kasus tanpa developer.
- **Produk**: gedung 9 station + rest, timer & bel, template Konseling/Racik/Distribusi, skor otomatis berbasis rubrik, CMS kasus, karakter custom, toko coin kosmetik (F3).
- **Prinsip**:
  - Mesin game tidak tahu isi kasus: developer buat *template*, mentor buat *kasus* (`scenario_json`).
  - **Coin hanya kosmetik** — tidak pernah memengaruhi skor, timer, hint, akses kasus.
  - Skor & saldo coin dihitung di **server**, tidak pernah di browser (kecuali scoring sementara F0).
  - Penilaian dari event log (tag/aksi) → rubrik; game, CMS, dan AI nanti pakai aturan sama.
- Target performa: ≥30 fps di Android kelas menengah (preset rendah).

## Arsitektur
- FE: React 19 + Vite, R3F/drei (render), Rapier (fisika, collision kamera), Zustand (state), React+Tailwind (HUD/form/toko), nipplejs (HP), react-router.
- Tema: token & komponen dari proyek landing `../v2-landing-ukaisyndrome` (lihat `docs/DEVELOPMENT.md` §Tema & UI).
- Route: `/` (dan `/play`) = satu halaman game lazy; `/osce/*` lama → redirect ke padanannya; main menu, Karakter, Pengaturan tampil sebagai overlay di atas scene 3D. Struktur: `docs/DEVELOPMENT.md` §Struktur.
- Karakter: Kenney Blocky (CC0), tampilan = atlas skin dirakit di browser dari loadout (localStorage sampai API F1).
- Gedung = data (`world/layout.ts`), tekstur prosedural; alur ujian = store murni `state/examStore.ts`.
- BE (belum di repo ini): Flask Syndrome UKAI, blueprint `osce` & `shop`, PostgreSQL (JSONB), aset .glb di CDN, payment gateway lokal.
- Auth & role: pakai login Syndrome UKAI (Peserta, Mentor, Admin); tidak ada role baru.
- Alur data: kasus dari API → event dikirim saat main → scoring engine server → laporan.

## Batasan (jangan melebar)
- Kerjakan hanya yang ada di roadmap/todo `docs/PROGRESS.md`. Ide baru → tawarkan sebagai opsi (masuk backlog).
- **Di luar cakupan sekarang**: Industri/Lab (F4), pasien AI/suara (F5), toko & coin **nyata** (F3: server, pembayaran — UI prototipe dengan API tiruan `shopApi.ts` sudah diizinkan user 2026-11-29), gacha/trading/cash-out (tidak pernah), item yang memengaruhi gameplay (tidak pernah), replay 3D, penilaian manual, multiplayer, leaderboard, native app, offline.
- Keputusan desain di dokumen desain §Keputusan desain: ubah dokumen dulu sebelum mengerjakan perubahan.
- Tidak menambah dependency/infrastruktur tanpa persetujuan user.

## Aturan kerja (wajib)
- Item yang ada di Todo boleh langsung dikerjakan sampai tuntas (tulis kode, build, lint, commit lokal) tanpa konfirmasi per langkah.
- **Konfirmasi dulu** untuk: dependency baru, hapus file/data, push ke remote, ubah keputusan desain, apa pun di luar Todo.
- Jangan ubah data / tampilkan rahasia `.env`.
- Selesai tugas: `npm run build && npm run lint` harus lolos sebelum commit.
- Bahasa Indonesia, respons singkat. Akhiri dengan **opsi langkah berikutnya** (A/B/C).

## Hemat konteks — urutan baca
1. File ini. 2. `docs/PROGRESS.md` — cukup untuk mulai.
3. Bila perlu: `docs/DECISIONS.md` (sebelum mengubah perilaku), `docs/DEVELOPMENT.md` (struktur, uji browser, **jebakan teknis**), dokumen desain per bagian (grep `##`, jangan dibaca utuh). `docs/log/` = kronologi & eksperimen gagal.

## Wajib setelah tiap tugas
- Perbarui `docs/PROGRESS.md` (Todo, Antrian, handoff **Sekarang**); keputusan baru → `docs/DECISIONS.md`; jebakan baru → DEVELOPMENT §Jebakan. Commit kecil, pesan menjelaskan *kenapa*.
- `.claude/`: hook SessionStart menyuntik Sekarang/Todo/git; hook Stop mengingatkan update PROGRESS; deny list perintah destruktif.
