import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from 'three'
import { WALL_H } from './layout'
import { PALETTE } from './palette'

// Tekstur prosedural (canvas) — tanpa unduhan aset. Dibuat sekali, dipakai ulang lewat clone().
const cache = new Map<string, Texture>()
const once = (key: string, make: () => HTMLCanvasElement) => {
  let t = cache.get(key)
  if (!t) {
    t = new CanvasTexture(make())
    t.colorSpace = SRGBColorSpace
    t.wrapS = t.wrapT = RepeatWrapping
    t.anisotropy = 4
    cache.set(key, t)
  }
  return t
}
// acak deterministik supaya pola sama tiap muat
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

export const TILE_M = 0.6 // ukuran ubin
const TILES = 4 // ubin per sisi kanvas -> satu ulangan = 2,4 m

/** Ubin lantai 60 cm: nat, variasi warna per ubin, bintik halus. `tint` = warna dasar (per ruang). */
function floorCanvas(tint: string) {
  const px = 128, c = document.createElement('canvas'); c.width = c.height = px * TILES
  const g = c.getContext('2d')!, r = rng(7)
  for (let i = 0; i < TILES; i++) for (let j = 0; j < TILES; j++) {
    g.fillStyle = tint; g.fillRect(i * px, j * px, px, px)
    g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '31,26,26'},${0.03 + r() * 0.04})` // variasi ubin
    g.fillRect(i * px, j * px, px, px)
  }
  for (let k = 0; k < 2500; k++) { // bintik teraso
    g.fillStyle = `rgba(31,26,26,${0.04 + r() * 0.06})`
    g.fillRect(r() * c.width, r() * c.height, 1.5, 1.5)
  }
  g.fillStyle = 'rgba(115,107,104,0.55)' // nat (fg-subtle)
  for (let i = 0; i < TILES; i++) { g.fillRect(i * px, 0, 3, c.height); g.fillRect(0, i * px, c.width, 3) }
  return c
}

/** Lantai seukuran `w`×`d` meter (repeat menyesuaikan agar ubin tetap 60 cm). */
export function floorTexture(tint: string, w: number, d: number) {
  const t = once(`floor:${tint}`, () => floorCanvas(tint)).clone()
  t.repeat.set(w / (TILE_M * TILES), d / (TILE_M * TILES))
  t.needsUpdate = true
  return t
}

/**
 * Dinding dua warna khas gedung kampus/klinik, dipetakan pada sumbu tinggi (V) sisi kotak setinggi WALL_H:
 * plint gelap 12 cm, panel bawah brand-50 sampai 1,1 m, list kuning tipis, dinding atas putih hangat.
 */
export function wallTexture() {
  return once('wall', () => {
    const H = 512, c = document.createElement('canvas'); c.width = 64; c.height = H
    const g = c.getContext('2d')!, y = (m: number) => H - (m / WALL_H) * H // meter dari lantai -> piksel
    const upper = g.createLinearGradient(0, 0, 0, y(1.1))
    upper.addColorStop(0, '#fbfaf9'); upper.addColorStop(1, PALETTE.wall)
    g.fillStyle = upper; g.fillRect(0, 0, 64, y(1.1))
    g.fillStyle = PALETTE.wainscot; g.fillRect(0, y(1.1), 64, y(0.12) - y(1.1))
    g.fillStyle = PALETTE.accent; g.fillRect(0, y(1.13), 64, y(1.1) - y(1.13)) // list pembatas
    g.fillStyle = 'rgba(31,26,26,0.12)'; g.fillRect(0, y(1.1), 64, 2) // bayangan list
    g.fillStyle = PALETTE.baseboard; g.fillRect(0, y(0.12), 64, H - y(0.12))
    return c
  })
}
