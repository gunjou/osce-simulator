/// <reference types="node" />
// Jalankan: node src/features/osce/state/dialog.check.ts
import assert from 'node:assert/strict'
import { createDialogStore, validateDialog, type Scenario } from './dialog.ts'
import kasus from '../data/kasus-demam-anak.json' with { type: 'json' }

const sc = kasus as Scenario
assert.deepEqual(validateDialog(sc.dialog), []) // kasus contoh utuh
assert.equal(validateDialog({ start: 'x', nodes: { a: { npc: '', choices: [{ text: '', next: 'zz' }] } } }).length, 2)

const st = createDialogStore()
st.getState().open(sc)
assert.equal(st.getState().node, 'n1')
st.getState().choose(0)
assert.equal(st.getState().node, 'n2')
assert.deepEqual(st.getState().picked[0].tags, ['salam', 'tanya_pasien', 'tanya_usia'])
st.getState().close()
st.getState().open(sc) // dibuka lagi: lanjut, bukan ulang
assert.equal(st.getState().node, 'n2')
st.getState().choose(9) // pilihan tidak ada: diabaikan
assert.equal(st.getState().picked.length, 1)
// semua node akhir bisa dicapai: jalur selalu pilihan pertama berakhir di "end"
for (let n = 0; n < 20 && st.getState().node !== 'end'; n++) st.getState().choose(0)
assert.equal(st.getState().node, 'end')
console.log('dialog.check OK')
