/// <reference types="node" />
// Jalankan: node src/features/osce/state/dialog.check.ts
import assert from 'node:assert/strict'
import { categories, createDialogStore, validateScenario, type Scenario } from './dialog.ts'
import kasus from '../data/kasus-demam-anak.json' with { type: 'json' }
import kasus2 from '../data/kasus-batuk-kaptopril.json' with { type: 'json' }
import { scoreStation } from './scoring.ts'
import { demoExam } from '../data/demoExam.ts'

const sc = kasus as Scenario
assert.deepEqual(validateScenario(sc), []) // kasus contoh utuh
// kasus dispensing kaptopril: valid; jalur ideal = 100 & lulus kritis; hentikan obat sendiri = gagal kritis
const sc2 = kasus2 as Scenario
assert.deepEqual(validateScenario(sc2), [])
const bad2 = new Set(['salah_analisis', 'tutupi_eso', 'hentikan_sendiri'])
const ideal = sc2.aksi.map((a) => a.tags ?? []).filter((t) => !t.some((x) => bad2.has(x)))
assert.equal(scoreStation(sc2.rubrik, ideal).skor, 100); assert.equal(scoreStation(sc2.rubrik, ideal).lulusKritis, true)
assert.equal(scoreStation(sc2.rubrik, [...ideal, ['hentikan_sendiri']]).lulusKritis, false)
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
// semua kasus paket contoh: valid; jalur ideal (tanpa aksi bertag terlarang) = 100 & lulus kritis; tiap aksi terlarang ber-kritis menggagalkan
for (const st of demoExam.stations) {
  const c = st.scenario
  if (!c) { assert.equal(st.template, 'istirahat'); continue }
  assert.deepEqual(validateScenario(c), [], `station ${st.no}`)
  assert.equal(!!c.pasien, st.template === 'konseling', `station ${st.no}: pasien hanya di Konseling`)
  const bad = new Set(c.rubrik.flatMap((r) => r.rule.type === 'forbidden' ? r.rule.tags : []))
  const ideal = c.aksi.map((a) => a.tags ?? []).filter((t) => !t.some((x) => bad.has(x)))
  const sk = scoreStation(c.rubrik, ideal)
  assert.equal(sk.skor, 100, `station ${st.no}`); assert.equal(sk.lulusKritis, true)
  for (const r of c.rubrik) if (r.kritis && r.rule.type === 'forbidden') assert.equal(scoreStation(c.rubrik, [...ideal, [r.rule.tags[0]]]).lulusKritis, false)
}
console.log('dialog.check OK')
