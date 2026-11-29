/// <reference types="node" />
// Jalankan: node src/features/osce/character/skinPixels.check.ts
import assert from 'node:assert/strict'
import { applyHijab, copyHead, hexRgb, recolorPants, recolorSkin, shadeOf, type Px } from './skinPixels.ts'

const W = 1024
const atlas = (hex: string): Px => { const d = new Uint8ClampedArray(W * W * 4); const [r, g, b] = hexRgb(hex); for (let i = 0; i < d.length; i += 4) { d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255 } return { data: d, width: W, height: W } }
const at = (p: Px, x: number, y: number) => { const i = (y * W + x) * 4; return [p.data[i], p.data[i + 1], p.data[i + 2]] }

// shadeOf: gradasi kulit dikenali, merah dasi tidak
assert.ok(Math.abs(shadeOf(hexRgb('7f4d3a'), hexRgb('8d5641'))! - 0.9) < 0.03)
assert.equal(shadeOf(hexRgb('d74d5c'), hexRgb('8d5641')), null)

// recolorSkin hanya di area yang diminta, bayangan dipertahankan
const p = atlas('8d5641')
recolorSkin(p, [0, 0, 100, 100], '#8d5641', '#f6d1a5')
assert.deepEqual(at(p, 10, 10), hexRgb('f6d1a5'))
assert.deepEqual(at(p, 500, 500), hexRgb('8d5641'))

// celana abu gelap -> navy di area kaki saja
const q = atlas('3c3c44')
recolorPants(q, '#1e3a8a')
assert.notDeepEqual(at(q, 600, 850), hexRgb('3c3c44'))
assert.deepEqual(at(q, 600, 700), hexRgb('3c3c44'))

// hijab: sisi kepala tertutup, kulit wajah depan tetap, rambut di dahi tertutup
const h = atlas('f6d1a5')
for (let y = 130; y < 150; y++) for (let x = 130; x < 250; x++) { const i = (y * W + x) * 4; h.data[i] = 0x99; h.data[i + 1] = 0x5a; h.data[i + 2] = 0x41 } // poni
applyHijab(h, '#f6d1a5', '#115e59')
assert.deepEqual(at(h, 50, 200), hexRgb('115e59')) // sisi
assert.deepEqual(at(h, 190, 240), hexRgb('f6d1a5')) // kulit wajah
assert.notDeepEqual(at(h, 190, 140), [0x99, 0x5a, 0x41]) // poni tertutup

// copyHead hanya menyalin area kepala
const body = atlas('ffffff'); copyHead(body, atlas('000000'))
assert.deepEqual(at(body, 100, 100), [0, 0, 0]); assert.deepEqual(at(body, 700, 700), [255, 255, 255])
console.log('skinPixels.check OK')
