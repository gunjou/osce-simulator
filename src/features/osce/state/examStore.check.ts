/// <reference types="node" />
// Jalankan: node src/features/osce/state/examStore.check.ts
import assert from 'node:assert/strict'
import { createExamStore } from './examStore.ts'
import { demoExam } from '../data/demoExam.ts'

// station Konseling pertama (demam anak) dipindah ke depan agar alur skor teruji di station 1
const kons = demoExam.stations.find((t) => t.template === 'konseling')!
const stations = [kons, ...demoExam.stations.filter((t) => t !== kons)].map((t, i) => ({ ...t, no: i + 1 }))
const st = createExamStore({ ...demoExam, stations, bacaDetik: 60, stationDetik: 600, jedaDetik: 60 })
const s = () => st.getState()
s().start(0); assert.equal(s().phase, 'roam') // tidak bisa mulai tanpa baca soal
s().openBrief(1000); assert.equal(s().phase, 'reading'); assert.equal(s().endsAt, 61_000)
s().tick(30_000); assert.equal(s().phase, 'reading')
s().tick(61_500); assert.equal(s().phase, 'active'); assert.equal(s().endsAt, 661_000) // waktu dihitung dari akhir baca
s().log('dialog_choice', ['salam'], 62_000)
s().log('dialog_choice', ['pilih_antibiotik'], 63_000)
assert.deepEqual(s().events[0], { station: 1, tMs: 1_000, tipe: 'dialog_choice', tags: ['salam'] })
s().finish(100_000, true) // selesai dini
assert.equal(s().idx, 1); assert.equal(s().phase, 'roam'); assert.equal(s().endsAt, 160_000) // jeda 60 s
s().tick(150_000); assert.equal(s().phase, 'roam')
const r0 = s().results[0]
assert.equal(r0.dipakaiMs, 39_000); assert.equal(r0.selesaiDini, true)
assert.equal(r0.nilai?.lulusKritis, false); assert.equal(r0.nilai?.items[0].skor, 3) // salam ada, antibiotik = gagal kritis
s().log('dialog_choice', ['x'], 101_000); assert.equal(s().events.length, 2) // di luar station: diabaikan
// station 2: jeda habis -> soal terbuka otomatis, lalu habis waktu
s().tick(200_000); assert.equal(s().phase, 'reading'); assert.equal(s().startedAt, 160_000)
s().tick(260_000); s().tick(900_000)
assert.equal(s().results[1].dipakaiMs, 600_000); assert.equal(s().results[1].selesaiDini, false); assert.ok(s().results[1].nilai) // station berrubrik tetap dinilai walau tanpa aksi
// sisa station lalu selesai semua
for (let k = 2, t = 1e6; k < demoExam.stations.length; k++, t += 10) { s().openBrief(t); s().start(t + 1); s().finish(t + 2, true) }
assert.equal(s().phase, 'finished'); assert.equal(s().results.length, 10)
s().tick(3e6); assert.equal(s().phase, 'finished') // tidak ada jeda setelah station terakhir
s().openBrief(2e6); assert.equal(s().phase, 'finished') // tidak ada station lagi
console.log('examStore.check OK')
