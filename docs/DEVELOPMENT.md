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
src/main.tsx, App.tsx      entry; App.tsx = smoke test 3D (diganti route /osce di F0)
src/index.css              Tailwind v4 (@import "tailwindcss")
src/features/osce/         (belum dibuat) routes, engine, character, stations, ui, state, api, assets
```
- Tailwind v4 via plugin `@tailwindcss/vite` (tanpa tailwind.config).
- State game di store Zustand (`useExamStore`, `useEventLog`, `useCharacterStore`).
- Setiap aksi peserta = event `{t_ms, tipe, payload}`; tipe event lihat desain §Gameplay.
- Kasus & rubrik = data JSON; jangan hardcode isi kasus di komponen.
- Route 3D di-lazy load (`React.lazy`) agar bundle three.js tidak ikut halaman lain.
