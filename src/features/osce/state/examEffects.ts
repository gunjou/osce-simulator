import { ring } from '../engine/bell'
import { camState } from '../engine/rig'
import { BENCH_LOCAL, NPC_LOCAL, roomPt } from '../world/layout'
import { examStore } from './examStore'
import { dialogStore } from './dialog'
import { settingsStore } from './settings'

/** Efek samping perubahan fase ujian: bel & kamera interaksi. Kembalikan fungsi unsubscribe. */
export const bindExamEffects = () => examStore.subscribe((s, prev) => {
  if (s.phase === prev.phase) return
  const { suaraBel: bell, volume } = settingsStore.getState()
  if (bell && s.phase === 'active') ring(1, volume / 100) // bel mulai
  if (bell && prev.phase === 'active') ring(2, volume / 100) // bel selesai
  // panel soal: kamera menghadap pintu dari lorong
  camState.shot = s.phase === 'reading' && s.idx < 10 ? { pos: roomPt(s.idx, 0, 2.2, 5), look: roomPt(s.idx, 0, 1.6, 0) } : null
  if (s.phase !== 'active') dialogStore.getState().close() // waktu habis/selesai: percakapan ditutup
  if (s.phase === 'roam' && s.idx === 0) dialogStore.getState().reset() // sesi baru
})

/** Kamera dialog + catat aksi ke event log: dari depan-samping pasien, wajah pasien di tengah. */
export const bindDialogCamera = () => dialogStore.subscribe((d, prev) => {
  // tiap aksi baru = event dialog_choice
  if (d.picked.length > prev.picked.length) examStore.getState().log('dialog_choice', d.picked.at(-1)!.tags, Date.now())
  if (d.open === prev.open) return
  const { idx: i, exam } = examStore.getState()
  const bench = !d.scenario?.pasien && BENCH_LOCAL[exam.stations[i]?.template]
  const { lx, lz } = bench || NPC_LOCAL
  // pasien: wajah di tengah; meja: dari belakang bahu peserta, permukaan meja terlihat
  camState.shot = !d.open ? null : bench ? { pos: roomPt(i, lx + 0.6, 2.3, lz + 2.4), look: roomPt(i, lx, 0.9, lz) }
    : { pos: roomPt(i, lx + 1.6, 1.75, lz + 2.4), look: roomPt(i, lx - 0.3, 1.2, lz) }
})
