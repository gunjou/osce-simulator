/// <reference types="node" />
// Jalankan: node src/features/osce/state/shop.check.ts
import assert from 'node:assert/strict'
import { CATALOG, buy, itemId, owns } from './shop.ts'

const free = CATALOG.filter((i) => i.harga === 0)
assert.equal(free.length, 8) // 5 wajah + 3 pakaian basic
assert.equal(CATALOG.find((i) => i.id === 'outfit:apoteker')?.harga, 0)
assert.equal(CATALOG.find((i) => i.id === 'face:d')?.harga, 300) // non-manusia
assert.equal(CATALOG.find((i) => i.id === 'face:b')?.harga, 150)
const w = { saldo: 200, owned: [] }
assert.ok(owns(w, 'face', 'q')); assert.ok(!owns(w, 'face', 'b'))
const w2 = buy(w, itemId('face', 'b'))
assert.deepEqual(w2, { saldo: 50, owned: ['face:b'] })
assert.ok(typeof w2 !== 'string' && owns(w2, 'face', 'b'))
assert.equal(buy(w2 as typeof w, 'face:b'), 'Item sudah dimiliki')
assert.equal(buy(w2 as typeof w, 'face:d'), 'Coin tidak cukup')
assert.equal(buy(w, 'face:q'), 'Item sudah dimiliki') // gratis
assert.equal(buy(w, 'x'), 'Item tidak ditemukan')
console.log('shop.check OK')
