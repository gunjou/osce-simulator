/// <reference types="node" />
// Jalankan: node src/features/osce/engine/interaction.check.ts
import assert from 'node:assert/strict'
import { nearest, type Interactable } from './interaction.ts'

const it = (x: number, z: number, enabled = true, r = 2): Interactable => ({ x, z, r, label: '', enabled, act: () => {} })
const m = new Map([['a', it(0, 0)], ['b', it(1, 0)], ['off', it(0.2, 0, false)]])
assert.equal(nearest(0.9, 0, m), 'b') // terdekat menang
assert.equal(nearest(0.1, 0, m), 'a') // yang nonaktif diabaikan walau lebih dekat
assert.equal(nearest(10, 0, m), null) // di luar radius
console.log('interaction.check OK')
