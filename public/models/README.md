# Aset model

## `blocky/` — karakter peserta (dipakai)
Sumber: Kenney **Blocky Characters 2.0**, lisensi **CC0 1.0**, unduh 2026-11-29 dari kenney.nl (`License-Kenney.txt`).
- `character.glb` = `character-a.glb` asli: 6 bagian rigid (head, torso, arm/leg kiri-kanan) + 27 animasi
  (dipakai: idle, walk, sprint; siap untuk nanti: pick-up, interact-right, emote-yes/no, sit).
- `Textures/texture-a..r.png` = 18 skin asli (atlas 1024 px berlabel Head/Torso/Arm/Leg, mirip skin Roblox/Minecraft).
- `Textures/texture-apoteker.png` = turunan skin `q` (jas hitam → jas putih, kemeja → biru muda), `tools/labcoat.mjs`.
- `Textures/texture-apoteker-wanita.png`, `texture-apoteker-hijab.png` = kepala skin `e` + badan apoteker; hijab menutup rambut, telinga, leher (`tools/skins-wanita.mjs`).
Kustomisasi karakter = ganti/lukis tekstur atlas; model & animasi sama untuk semua skin.
