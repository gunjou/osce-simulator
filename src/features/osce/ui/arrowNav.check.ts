import assert from 'node:assert/strict'
import { pickNext } from './arrowNav.ts'
const col = [{ x: 0, y: 0 }, { x: 0, y: 50 }, { x: 0, y: 100 }]
assert.equal(pickNext(col, 0, 'down'), 1)
assert.equal(pickNext(col, 2, 'down'), 0) // melingkar
assert.equal(pickNext(col, 0, 'up'), 2)
assert.equal(pickNext(col, 1, 'left'), 1) // tidak ada di kiri: diam
// grid chip: baris 1 (3 tombol), baris 2 (1 tombol di kiri)
const grid = [{ x: 0, y: 0 }, { x: 60, y: 0 }, { x: 120, y: 0 }, { x: 0, y: 60 }]
assert.equal(pickNext(grid, 0, 'right'), 1)
assert.equal(pickNext(grid, 2, 'down'), 3)
assert.equal(pickNext(grid, 3, 'up'), 0) // kolom terdekat
console.log('arrowNav ok')
