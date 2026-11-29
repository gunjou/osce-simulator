import { ring } from '../engine/bell'
import { camState } from '../engine/rig'
import { STATIONS } from '../world/layout'
import { examStore } from './examStore'
import { dialogStore } from './dialog'
import { NPC_POS } from '../world/layout'
import { settingsStore } from './settings'

/** Efek samping perubahan fase ujian: bel & kamera interaksi. Kembalikan fungsi unsubscribe. */
export const bindExamEffects = () => examStore.subscribe((s, prev) => {
  if (s.phase === prev.phase) return
  const { suaraBel: bell, volume } = settingsStore.getState()
  if (bell && s.phase === 'active') ring(1, volume / 100) // bel mulai
  if (bell && prev.phase === 'active') ring(2, volume / 100) // bel selesai
  // panel soal: kamera menghadap pintu dari lorong
  const x = STATIONS[s.idx]?.x ?? 0
  camState.shot = s.phase === 'reading' ? { pos: [x, 2.2, 5], look: [x, 1.6, 0] } : null
  if (s.phase !== 'active') dialogStore.getState().close() // waktu habis/selesai: percakapan ditutup
  if (s.phase === 'roam' && s.idx === 0) dialogStore.getState().reset() // sesi baru
})

/** Kamera dialog: dari depan-samping pasien, wajah pasien di tengah. */
export const bindDialogCamera = () => dialogStore.subscribe((d, prev) => {
  if (!!d.node === !!prev.node) return
  const [nx, , nz] = NPC_POS
  camState.shot = d.node ? { pos: [nx + 1.6, 1.75, nz + 2.4], look: [nx - 0.3, 1.2, nz] } : null
})
