/// <reference types="node" />
// Jalankan: node src/features/osce/state/dialog.check.ts
import assert from 'node:assert/strict'
import { categories, createDialogStore, validateScenario, type Scenario } from './dialog.ts'
import kasus from '../data/kasus-demam-anak.json' with { type: 'json' }

const sc = kasus as Scenario
assert.deepEqual(validateScenario(sc), []) // kasus contoh utuh
assert.deepEqual(categories(sc), ['Pembuka', 'Gali informasi', 'Rekomendasi', 'KIE', 'Penutup'])
const bad: Scenario = { ...sc, aksi: [sc.aksi[0], sc.aksi[0]], rubrik: [{ aspek: 'x', bobot: 1, rule: { type: 'has_event', tag: 'zz' } }] }
assert.equal(validateScenario(bad).length, 3) // ganda, tanpa penutup, tag rubrik hilang

const st = createDialogStore()
const s = () => st.getState()
s().ask('salam'); assert.equal(s().picked.length, 0) // belum dibuka: diabaikan
s().start(sc)
assert.equal(s().reply, sc.keluhan_awal)
s().ask('tanya_usia'); s().ask('nope')
assert.deepEqual(s().picked, [{ id: 'tanya_usia', tags: ['tanya_usia'] }])
assert.match(s().reply, /4 tahun/)
s().ask('tanya_pekerjaan'); assert.deepEqual(s().picked[1].tags, []) // aksi tanpa tag tetap tercatat
s().close(); s().start(sc) // dibuka lagi: lanjut
assert.equal(s().picked.length, 2); assert.equal(s().open, true)
s().ask('tutup'); assert.equal(s().ended, true)
s().ask('salam'); assert.equal(s().picked.length, 3) // setelah penutup: diabaikan
console.log('dialog.check OK')
