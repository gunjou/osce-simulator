import { ring } from '../engine/bell'
import { camState } from '../engine/rig'
import { STATIONS } from '../world/layout'
import { examStore } from './examStore'

/** Efek samping perubahan fase ujian: bel & kamera interaksi. Kembalikan fungsi unsubscribe. */
export const bindExamEffects = () => examStore.subscribe((s, prev) => {
  if (s.phase === prev.phase) return
  if (s.phase === 'active') ring(1) // bel mulai
  if (prev.phase === 'active') ring(2) // bel selesai
  // panel soal: kamera menghadap pintu dari lorong
  const x = STATIONS[s.idx]?.x ?? 0
  camState.shot = s.phase === 'reading' ? { pos: [x, 2.2, 5], look: [x, 1.6, 0] } : null
})
