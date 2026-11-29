/// <reference types="node" />
// Jalankan: node src/features/osce/state/scoring.check.ts
import assert from 'node:assert/strict'
import { scoreItem, scoreStation, type RubricItem } from './scoring.ts'

const log = [['salam', 'tanya_usia'], ['tanya_durasi'], ['tanya_usia'], ['rekomendasi_obat']]
assert.equal(scoreItem({ type: 'count_tags', tags: ['tanya_usia', 'tanya_durasi', 'tanya_alergi'], map: { 0: 0, 1: 1, 2: 2, 3: 3 } }, log), 2) // duplikat dihitung sekali
assert.equal(scoreItem({ type: 'has_event', tag: 'salam' }, log), 3)
assert.equal(scoreItem({ type: 'forbidden', tags: ['pilih_antibiotik'] }, log), 3)
assert.equal(scoreItem({ type: 'forbidden', tags: ['tanya_durasi'] }, log), 0)
assert.equal(scoreItem({ type: 'order_before', a: 'tanya_usia', b: 'rekomendasi_obat' }, log), 3)
assert.equal(scoreItem({ type: 'order_before', a: 'rekomendasi_obat', b: 'tanya_usia' }, log), 0)
assert.equal(scoreItem({ type: 'order_before', a: 'kie_dosis', b: 'x' }, log), 0) // a tidak ada

const rub: RubricItem[] = [
  { aspek: 'salam', bobot: 1, rule: { type: 'has_event', tag: 'salam' } },
  { aspek: 'antibiotik', bobot: 2, kritis: true, rule: { type: 'forbidden', tags: ['pilih_antibiotik'] } },
  { aspek: 'kie', bobot: 1, rule: { type: 'has_event', tag: 'kie_dosis' } },
]
const r = scoreStation(rub, log)
assert.equal(r.skor, 75); assert.equal(r.global, 3); assert.equal(r.lulusKritis, true)
const bad = scoreStation(rub, [...log, ['pilih_antibiotik']])
assert.equal(bad.lulusKritis, false); assert.equal(bad.skor, 25); assert.equal(bad.global, 1)
assert.equal(scoreStation([], log).skor, 0)
// tanpa aksi (atau hanya aksi penutup): item forbidden ikut 0, skor 0, gagal kritis
const kosong = scoreStation(rub, [['penutup']])
assert.equal(kosong.skor, 0); assert.equal(kosong.lulusKritis, false)
console.log('scoring.check OK')
