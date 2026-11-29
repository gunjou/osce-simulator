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

// 10 ruang (9 soal + 1 istirahat) dalam 2 baris mengapit lorong lebar: station 1–5 di utara (kiri dari arah
// masuk), 6–10 di selatan berurutan balik sehingga 1 berhadapan dengan 10 (sirkuit memutar).
// Tiap ruang punya koordinat lokal: pintu di z=0, ruang di z<0, lorong di z>0; ruang selatan = diputar 180°.
// Isi/template tiap ruang datang dari paket ujian, bukan dari sini.
export const ROOM = { w: 8, d: 8 }
const W = 10 // lebar lorong
const PER_ROW = 5
const RX1 = (PER_ROW * ROOM.w) / 2, RX0 = -RX1
export const STATIONS = Array.from({ length: 10 }, (_, i) => {
  const north = i < PER_ROW
  const k = north ? i : 2 * PER_ROW - 1 - i // kolom: station 10 sekolom dengan station 1
  return { x: RX0 + ROOM.w / 2 + k * ROOM.w, z: north ? 0 : W, d: north ? 1 : -1, rot: north ? 0 : Math.PI }
})
export const CORRIDOR = { x0: RX0 - 1, x1: RX1 + 1, z1: W }

/** Titik lokal ruang ke-i (lx: kanan dari pintu dilihat dari lorong, lz: + ke lorong) → dunia [x, y, z]. */
export const roomPt = (i: number, lx: number, y: number, lz: number): [number, number, number] => {
  const s = STATIONS[i]
  return [s.x + s.d * lx, y, s.z + s.d * lz]
}

const doorsAt = (z: number) => STATIONS.filter((s) => s.z === z).map((s) => s.x)
const partitions = [RX0, ...STATIONS.slice(0, PER_ROW).map((st) => st.x + ROOM.w / 2)]
export const WALLS: Box[] = [
  ...wallX(0, CORRIDOR.x0, CORRIDOR.x1, doorsAt(0)), // dinding lorong utara (berpintu)
  ...wallX(W, CORRIDOR.x0, CORRIDOR.x1, doorsAt(W)), // dinding lorong selatan (berpintu)
  wallZ(CORRIDOR.x0, 0, W), wallZ(CORRIDOR.x1, 0, W), // ujung lorong
  ...wallX(-ROOM.d, RX0, RX1), ...wallX(W + ROOM.d, RX0, RX1), // dinding belakang ruang
  ...partitions.flatMap((x) => [wallZ(x, -ROOM.d, 0), wallZ(x, W, W + ROOM.d)]), // sekat antar ruang
]

// pasien ruang Konseling: di sisi pengunjung konter, di samping kursi pasien
export const NPC_LOCAL = { lx: -2.4, lz: -3.3 }
export const npcPos = (i: number) => roomPt(i, NPC_LOCAL.lx, 0, NPC_LOCAL.lz)
// titik kerja meja per template (lokal; sisi peserta meja, selaras furnitur di Building.tsx)
export const BENCH_LOCAL: Record<string, { lx: number; lz: number }> = {
  racik: { lx: -0.6, lz: -5.6 }, distribusi: { lx: -1.2, lz: -5.6 }, pembuatan: { lx: 0.6, lz: -5.8 },
}

export const SPAWN: [number, number, number] = [STATIONS[0].x - 1, 1, W / 2]
