// Operasi piksel atlas skin Kenney (murni, tanpa DOM) — dipakai composeSkin & dicek node.
// Koordinat dalam piksel atlas 1024; diskalakan bila atlas berukuran lain.

export type Px = { data: Uint8ClampedArray | Uint8Array; width: number; height: number }
export type Rect = [x0: number, y0: number, x1: number, y1: number]
type RGB = [number, number, number]

export const hexRgb = (h: string): RGB => [0, 2, 4].map((o) => parseInt(h.replace('#', '').slice(o, o + 2), 16)) as RGB

// Area atlas (1024 px): jaring kepala, sisi-sisi kepala yang tertutup hijab, mata/alis, kaki (celana)
export const HEAD: Rect = [0, 0, 512, 384]
export const HEAD_FRONT: Rect = [128, 128, 256, 256]
export const HIJAB_FULL: Rect[] = [[128, 0, 256, 128], [0, 128, 128, 256], [256, 128, 384, 256], [384, 128, 512, 256], [128, 256, 256, 384]]
export const EYES: Rect = [146, 168, 240, 222]
export const LEGS: Rect = [480, 790, 1024, 1000]
export const BODY_SKIN_BASE = '#8d5641' // warna kulit tangan pada skin jas apoteker

const scale = (p: Px, r: Rect): Rect => { const k = p.width / 1024; return [r[0] * k, r[1] * k, r[2] * k, r[3] * k] }
const inRect = (x: number, y: number, r: Rect) => x >= r[0] && x < r[2] && y >= r[1] && y < r[3]

/** Faktor bayangan k bila warna = base × k (warna sekeluarga kulit), atau null. */
export function shadeOf(c: RGB, base: RGB, tol = 0.12): number | null {
  const kr = c[0] / base[0], kg = c[1] / base[1], kb = c[2] / base[2]
  if (Math.abs(kr - kg) > tol || Math.abs(kr - kb) > tol) return null
  const k = (kr + kg + kb) / 3
  return k >= 0.6 && k <= 1.15 ? k : null
}

function forEach(p: Px, area: Rect, fn: (i: number, x: number, y: number) => void) {
  const [x0, y0, x1, y1] = scale(p, area).map(Math.round)
  const ch = p.data.length / (p.width * p.height)
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) fn((y * p.width + x) * ch, x, y)
}
const put = (p: Px, i: number, c: RGB, k = 1) => { for (let j = 0; j < 3; j++) p.data[i + j] = Math.max(0, Math.min(255, Math.round(c[j] * k))) }
const get = (p: Px, i: number): RGB => [p.data[i], p.data[i + 1], p.data[i + 2]]

/** Ganti warna kulit (beserta gradasi bayangannya) di area tertentu. */
export function recolorSkin(p: Px, area: Rect, fromHex: string, toHex: string) {
  const from = hexRgb(fromHex), to = hexRgb(toHex)
  forEach(p, area, (i) => { const k = shadeOf(get(p, i), from); if (k !== null) put(p, i, to, k) })
}

/** Abu gelap (celana) -> warna baru, bayangan dipertahankan. */
export function recolorPants(p: Px, toHex: string) {
  const to = hexRgb(toHex)
  forEach(p, LEGS, (i) => {
    const [r, g, b] = get(p, i)
    if (Math.abs(r - g) < 12 && b - r < 16 && b - r > -6 && r < 0x60) put(p, i, to, Math.min(1.2, (r + 18) / 0x4e))
  })
}

/** Hijab: sisi/atas/belakang/bawah kepala tertutup penuh; di wajah depan hanya rambut (bukan kulit, bukan mata). */
export function applyHijab(p: Px, faceSkinHex: string, hijabHex: string) {
  const skin = hexRgb(faceSkinHex), hij = hexRgb(hijabHex)
  for (const r of HIJAB_FULL) forEach(p, r, (i) => put(p, i, hij))
  const eyes = scale(p, EYES), midY = scale(p, HEAD_FRONT)[1] + (scale(p, HEAD_FRONT)[3] - scale(p, HEAD_FRONT)[1]) * 0.62
  forEach(p, HEAD_FRONT, (i, x, y) => {
    if (inRect(x, y, eyes) || y > midY) return // mata/alis & wajah bawah (mulut, kumis) tetap
    const c = get(p, i)
    if (shadeOf(c, skin, 0.16) === null && !(c[0] > 0xe0 && c[1] > 0xe0 && c[2] > 0xe0)) put(p, i, hij, 0.95)
  })
}

/** Salin area kepala dari atlas wajah ke atlas badan (ukuran sama). */
export function copyHead(body: Px, face: Px) {
  forEach(body, HEAD, (i) => { for (let j = 0; j < 3; j++) body.data[i + j] = face.data[i + j] })
}
