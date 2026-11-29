// Data & geometri gedung (murni, tanpa three) supaya bisa dicek dengan node.

export type Box = { p: [number, number, number]; s: [number, number, number] }

export const WALL_H = 3, WALL_T = 0.2, DOOR_W = 1.4, DOOR_H = 2.2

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

// Lorong x -10..10, z 0..4. Ruang station di utara (z -6..0), lebar 6 m, pintu di tengah tiap ruang.
export const STATIONS = [
  { no: 1, nama: 'Konseling', x: -6, warna: '#d1fae5' },
  { no: 2, nama: 'Racik', x: 0, warna: '#fef3c7' },
  { no: 3, nama: 'Distribusi', x: 6, warna: '#e0e7ff' },
] as const
export const ROOM = { w: 6, d: 6 }

export const WALLS: Box[] = [
  ...wallX(0, -10, 10, STATIONS.map((s) => s.x)), // dinding lorong utara (berpintu)
  ...wallX(4, -10, 10), // dinding lorong selatan
  wallZ(-10, 0, 4), wallZ(10, 0, 4), // ujung lorong
  ...wallX(-ROOM.d, -9, 9), // dinding belakang ruang
  ...[-9, -3, 3, 9].map((x) => wallZ(x, -ROOM.d, 0)), // sekat antar ruang
]

// ≥3 m dari dinding ujung agar lengan kamera tidak tertekuk ke kepala saat menghadap +X
export const SPAWN: [number, number, number] = [-6.5, 1, 2]
