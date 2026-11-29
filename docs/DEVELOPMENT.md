# Development

## Setup
```bash
npm install   # Node 22+
```

## Perintah
| Perintah | Fungsi |
|---|---|
| `npm run dev` | Dev server Vite |
| `npm run build` | Typecheck (`tsc -b`) + build produksi |
| `npm run lint` | oxlint |
| `npm run preview` | Preview hasil build |

## Struktur & konvensi
```
src/main.tsx               entry + router (`/` → `/osce`)
src/index.css              Tailwind v4 (@import "tailwindcss")
src/features/osce/routes.tsx   route: /osce (MainMenu), /osce/karakter (CharacterCreator), /osce/play (OscePlay); semua lazy
src/features/osce/routes/   OscePlay (ruang uji + player + kamera)
src/features/osce/character/ CharacterModel (Kenney blocky glb + skin tekstur, crossfade animasi)
src/features/osce/state/     examStore.ts (alur ujian, + .check.ts), examEffects.ts (bel, kamera)
src/features/osce/data/      demoExam.ts (paket contoh lokal)
src/features/osce/world/     layout.ts (data gedung, murni) + layout.check.ts, Building.tsx (render + collider)
tools/                        skrip aset (labcoat.mjs: recolor skin)
src/features/osce/ui/       TouchControls (joystick, kamera sentuh, overlay portrait)
src/features/osce/engine/   PlayerController, ThirdPersonCamera, controls (keymap), rig.ts (matematika murni) + rig.check.ts (node)
```
- Tailwind v4 via plugin `@tailwindcss/vite` (tanpa tailwind.config).
- State game di store Zustand (`useExamStore`, `useEventLog`, `useCharacterStore`).
- Setiap aksi peserta = event `{t_ms, tipe, payload}`; tipe event lihat desain §Gameplay.
- Kasus & rubrik = data JSON; jangan hardcode isi kasus di komponen.
- Route 3D di-lazy load (`React.lazy`) agar bundle three.js tidak ikut halaman lain.
- Aset .glb di `public/models/` (asal & cara konversi: `public/models/README.md`). Dimuat via drei `useGLTF` (meshopt otomatis).
- Objek interaktif: render `<Interactable x z r label enabled act />` di scene; `InteractionManager` memilih yang terdekat, E/tombol HP memanggil `act`.
- Kamera interaksi: set `camState.shot = { pos, look }`, kembalikan `null` untuk TPV.
- Uji alur cepat: buka `/osce/play?cepat`.
- Debug fisika (dev saja): `window.__osce` berisi `playerPos`, `world`, `ctrl` (character controller) untuk tes gerak dari console.

## Tema & UI
- Sumber gaya: proyek `../v2-landing-ukaisyndrome` (`src/index.css`, `docs/design-tokens.md`). Token disalin ke `src/index.css` — jaga sinkron.
- Pakai token Tailwind (`bg-brand`, `text-fg-muted`, `border-line`, `bg-accent text-ink`, ...), **jangan hex langsung** di komponen. Dunia 3D: `world/palette.ts`.
- Merah `brand` = latar dominan (`tone-brand` / `tone-brand-dark` menimpa token netral), kuning `accent` = tombol utama & sorotan; teks kuning kecil di area merah pakai `text-highlight`.
- Bentuk: tombol `rounded-lg`, kartu/panel `rounded-xl`, badge `rounded-md`; hindari pil. Ikon: `lucide-react` (tanpa emoji). Font: Plus Jakarta Sans.
- Komponen dasar: `src/components/ui/` (`Button`, `Logo`, `Mascot`, `cn`). Metafora farmasi: panel soal = etiket (kepala `border-dashed`, label `tracking-widest uppercase`), stempel `.stamp`.
- Aset merek di `public/` (favicon, apple-touch-icon, icon-512) dari landing; `site.webmanifest` = fullscreen landscape.
