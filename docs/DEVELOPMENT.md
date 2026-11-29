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

## Deploy (VPS)
- https://osce.ukaisyndrome.id: Nginx menyajikan langsung `dist/` di folder clone VPS (`~/Project/ukai-syndrome/osce-simulator`), SPA fallback `try_files … /index.html`, `/assets/` cache 1 tahun, `index.html` no-cache, HTTPS certbot. www-data perlu izin telusur folder home.
- Update: push ke `main`, lalu di VPS `./deploy.sh` (pull ff-only → `npm ci` → tsc → build ke `dist-new` → tukar ke `dist`; berhenti bila ada perubahan lokal).

## Struktur
```
src/main.tsx                      router = osceRoutes (service tersendiri)
src/index.css                     token tema (dari landing) + animasi maskot/stempel/loading
src/components/ui/                Button, Logo, Mascot, cn (dipakai lintas fitur)
src/features/osce/
  routes.tsx                      / & /play → OscePlay (menu & karakter = overlay di scene); /osce/* → redirect; lainnya → /
  routes/                         MainMenu, CharacterCreator, OscePlay (+ OscePlayRoute: Suspense+loading), lazyPage
  engine/                         PlayerController (KCC Rapier), ThirdPersonCamera, controls (keymap, touchInput),
                                  rig.ts (kamera/gerak/gait murni, camState) + rig.check.ts,
                                  interaction.ts (+check) + Interactable.tsx, prompt.ts, bell.ts, ready.ts
  character/                      CharacterModel (glb Kenney + tekstur), composeSkin/loadout (wajah & pakaian),
                                  loadout.ts (pilihan + store persist), composeSkin.ts (rakit atlas), skinPixels.ts (+check)
  world/                          layout.ts (data gedung, wallX) + check, Building, Door, textures.ts, palette.ts
  state/                          examStore.ts (+check), examEffects.ts (bel/kamera), settings.ts (persist)
  ui/                             Hud, TouchControls, Fullscreen, LoadingScreen, SettingsDialog
  data/demoExam.ts                paket contoh lokal (3 station)
public/models/blocky/             Kenney character.glb + Textures/*.png (asal: public/models/README.md)
tools/                            skrip aset node+sharp (labcoat.mjs); jalankan dari folder yang punya sharp
```

## Konvensi
- Logika non-trivial = fungsi murni di `.ts` + `*.check.ts` (node, `assert`); import antar-file murni pakai ekstensi `.ts`.
- State per-frame (kamera, input, posisi pemain) = objek mutable modul; state UI = Zustand (vanilla `createStore` + `useStore`).
- Kasus & rubrik = data JSON; jangan hardcode isi kasus di komponen. Event peserta `{t_ms, tipe, payload}` (desain §Gameplay).
- Objek interaktif: `<Interactable x z r label enabled act />`; `InteractionManager` pilih terdekat; E / tombol HP → `act`.
- Kamera interaksi: `camState.shot = { pos, look }`; `null` = TPV.
- Skin karakter: `useSkinUrl(loadout)` → data URL → `CharacterModel textureUrl`. Area atlas di `skinPixels.ts`.

## Menguji di browser (Claude in Chrome / console)
- Dev server user biasanya sudah jalan di `localhost:5173` (Vite menolak instance kedua di proyek sama).
- Tombol: `window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }))` lalu `keyup` (tahan = jeda di antaranya).
- Dev saja: `window.__osce` = `{ playerPos, world, ctrl }`; modul bisa diimpor: `await import('/src/features/osce/engine/ready.ts')`.
- `?cepat` mempersingkat waktu baca/station. Tab harus terlihat — Chrome menghentikan render (rAF) di tab latar.

## Jebakan yang sudah ditemui
- **Rapier KCC**: collider silinder → macet total; RoundCuboid → tak bisa menjauh dari dinding; dua collider bertumpuk (panel pintu di dalam dinding) → macet saat menyusuri dinding; offset kecil (0,02) + autostep → nyangkut. Ukur dengan rekam posisi, jangan menebak.
- **Kenney glb**: UV di rentang 1..2 → tekstur wajib `RepeatWrapping`; `flipY = false`; model asli 2 m (diskalakan 0,8).
- **Klip animasi Kenney** melangkah setara 4,2 (walk) / 6,4 (sprint) m/s pada skala 0,8 → `CLIP_SPEED` di `rig.ts`.
- **StrictMode + R3F**: efek komponen DOM dijalankan ulang, efek di dalam Canvas tidak → status lintas keduanya (mis. flag siap) diatur oleh komponen Canvas sendiri.
- **Lint React** (oxlint): jangan mutasi nilai dari hook (clone tekstur di `useMemo`, pakai `setEffectiveTimeScale`), jangan `setState` sinkron di efek.
- **`import.meta.env`** tidak ada di node → pakai `import.meta.env?.DEV` di file yang ikut dicek node.
- **Tone merah**: komponen berlatar putih di dalam `tone-brand` wajib `tone-light`, kalau tidak teks ikut putih.
- **Kamera TPV**: spawn/ruang butuh ≥3 m di belakang karakter; terlalu dekat → karakter disembunyikan (`HIDE_ARM`).
- Uji layout HP di desktop: iframe 844×390 di tab dev + ganti `matchMedia` iframe sebelum modul jalan (poll `contentWindow` sampai URL game termuat, lalu `matchMedia = q => q.includes('coarse') ? {matches:true,…} : asli`). `resize_window` tidak mengubah viewport bila jendela dimaksimalkan.

## Tema & UI
- Sumber gaya: proyek `../v2-landing-ukaisyndrome` (`src/index.css`, `docs/design-tokens.md`). Token disalin ke `src/index.css` — jaga sinkron.
- Pakai token Tailwind (`bg-brand`, `text-fg-muted`, `border-line`, `bg-accent text-ink`, ...), **jangan hex langsung** di komponen. Dunia 3D: `world/palette.ts`.
- Merah `brand` = latar dominan (`tone-brand` / `tone-brand-dark` menimpa token netral), kuning `accent` = tombol utama & sorotan; teks kuning kecil di area merah pakai `text-highlight`.
- Bentuk: tombol `rounded-lg`, kartu/panel `rounded-xl`, badge `rounded-md`; hindari pil. Ikon: `lucide-react` (tanpa emoji). Font: Plus Jakarta Sans.
- Komponen dasar: `src/components/ui/` (`Button`, `Logo`, `Mascot`, `cn`). Metafora farmasi: panel soal = etiket (kepala `border-dashed`, label `tracking-widest uppercase`), stempel `.stamp`.
- Aset merek di `public/` (favicon, apple-touch-icon, icon-512) dari landing; `site.webmanifest` = fullscreen landscape.

- Plafon tidak punya collider: raycast lengan kamera tidak menahan kamera di bawah plafon. Fokus kamera dibatasi `MAX_FOCUS_Y` (ThirdPersonCamera) — naikkan bila nanti ada lantai 2/tangga.
- Overlay yang bisa lebih tinggi dari layar (HP landscape): jangan `items-center` + `overflow-auto` di pembungkus (atas terpotong, tak bisa digulir) — pakai `flex overflow-auto` + `m-auto` di isi.
