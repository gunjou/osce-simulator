# Aset model (sementara, prototipe F0)

Sumber: Quaternius, lisensi **CC0 1.0** (public domain), unduh 2026-11-29 dari itch.io.
- `char_male.glb`, `char_female.glb` ← Universal Base Characters [Standard], `Superhero_*_FullBody.gltf`
- `anims.glb` ← Universal Animation Library [Standard], `UAL1_Standard.glb` (tanpa root motion);
  hanya klip: Idle_Loop, Walk_Loop, Jog_Fwd_Loop, Idle_Talking_Loop, Interact, PickUp_Table

Konversi (gltf-transform): normal/roughness map dibuang, tekstur → WebP 512 px, mesh meshopt (didekode drei `useGLTF`).
Skeleton sama (65 tulang, gaya UE: root, pelvis, spine_01..). Item/outfit baru harus di-skin ke skeleton ini.
