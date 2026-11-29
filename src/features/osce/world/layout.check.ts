/// <reference types="node" />
// Jalankan: node src/features/osce/world/layout.check.ts
import assert from 'node:assert/strict'
import { DOOR_W, STATIONS, WALL_H, roomPt, wallX } from './layout.ts'

const len = (bs: ReturnType<typeof wallX>) => bs.filter((b) => b.s[1] === WALL_H).reduce((t, b) => t + b.s[0], 0)
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`)

near(len(wallX(0, -10, 10)), 20) // tanpa pintu = satu dinding utuh
const w = wallX(0, -10, 10, [6, -6, 0]) // urutan pintu bebas
near(len(w), 20 - 3 * DOOR_W) // panjang dinding penuh = total - lubang
assert.equal(w.filter((b) => b.s[1] < WALL_H).length, 3) // satu ambang per pintu
// tidak ada lubang yang tertutup: titik tengah tiap pintu tidak berada di dalam segmen tinggi penuh
for (const d of [-6, 0, 6]) assert.ok(!w.some((b) => b.s[1] === WALL_H && Math.abs(b.p[0] - d) < b.s[0] / 2))
// pintu di tepi tidak membuat segmen panjang negatif
assert.ok(wallX(0, 0, 4, [0.7]).every((b) => b.s[0] > 0))
// 2 baris: station 1 berhadapan dengan 10, 5 dengan 6; tiap pintu menghadap lorong
assert.equal(STATIONS[0].x, STATIONS[9].x); assert.equal(STATIONS[4].x, STATIONS[5].x)
assert.ok(STATIONS[0].z < STATIONS[9].z)
for (let i = 0; i < 10; i++) { const [, , zIn] = roomPt(i, 0, 0, -1); const [, , zOut] = roomPt(i, 0, 0, 1); assert.ok(zOut > 0 && zOut < 10 && (zIn < 0 || zIn > 10)) }
console.log('layout.check OK')
