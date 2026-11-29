// Data & geometri gedung (murni, tanpa three) supaya bisa dicek dengan node.
export type Box = { p: [number, number, number]; s: [number, number, number] }

// Ukuran diperbesar untuk karakter blocky (bahu ±0,64 m): pintu 2 m, lorong 6 m, ruang 8×8 m.
export const WALL_H = 3.5, WALL_T = 0.2, DOOR_W = 2, DOOR_H = 2.6

/** Dinding sepanjang sumbu X di posisi z, dari x0 ke x1, dengan lubang pintu (tengah di x) + ambang atas. */
export function wallX(z: number, x0: number, x1: number, doors: number[] = []): Box[] {
  const out: Box[] = []
  const gaps = [...doors].sort((a, b) => a - b).map((d) => [d - DOOR_W / 2, d + DOOR_W / 2])
  let x = x0
  for (const [g0, g1] of gaps) {
    if (g0 > x) out.push({ p: [(x + g0) / 2, WALL_H / 2, z], s: [g0 - x, WALL_H, WALL_T] })
    out.push({ p: [(g0 + g1) / 2, (DOOR_H + WALL_H) / 2, z], s: [g1 - g0, WALL_H - DOOR_H, WALL_T] }) // ambang
    x = g1
  }
  if (x1 > x) out.push({ p: [(x + x1) / 2, WALL_H / 2, z], s: [x1 - x, WALL_H, WALL_T] })
  return out
}

/** Dinding sepanjang sumbu Z di posisi x (tanpa pintu). */
export const wallZ = (x: number, z0: number, z1: number): Box => ({ p: [x, WALL_H / 2, (z0 + z1) / 2], s: [WALL_T, WALL_H, z1 - z0] })

// 10 ruang (9 soal + 1 istirahat) berjajar di utara lorong (z -8..0), lebar 8 m, pintu di tengah tiap ruang.
// Lorong x -41..41, z 0..6. Isi/template tiap ruang datang dari paket ujian, bukan dari sini.
export const ROOM = { w: 8, d: 8 }
export const STATIONS = Array.from({ length: 10 }, (_, i) => ({ x: -36 + i * ROOM.w }))
const RX0 = STATIONS[0].x - ROOM.w / 2, RX1 = STATIONS.at(-1)!.x + ROOM.w / 2
export const CORRIDOR = { x0: RX0 - 1, x1: RX1 + 1, z1: 6 }

export const WALLS: Box[] = [
  ...wallX(0, CORRIDOR.x0, CORRIDOR.x1, STATIONS.map((s) => s.x)), // dinding lorong utara (berpintu)
  ...wallX(CORRIDOR.z1, CORRIDOR.x0, CORRIDOR.x1), // dinding lorong selatan
  wallZ(CORRIDOR.x0, 0, CORRIDOR.z1), wallZ(CORRIDOR.x1, 0, CORRIDOR.z1), // ujung lorong
  ...wallX(-ROOM.d, RX0, RX1), // dinding belakang ruang
  ...[RX0, ...STATIONS.map((st) => st.x + ROOM.w / 2)].map((x) => wallZ(x, -ROOM.d, 0)), // sekat antar ruang
]

// ≥3 m dari dinding ujung agar lengan kamera tidak tertekuk ke kepala saat menghadap +X
// pasien ruang Konseling (relatif ke tengah ruang): di sisi pengunjung konter, di samping kursi pasien
export const npcPos = (i: number): [number, number, number] => [STATIONS[i].x - 2.4, 0, -3.3]

export const SPAWN: [number, number, number] = [STATIONS[0].x - 1, 1, 3]
