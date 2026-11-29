import { createStore } from 'zustand/vanilla'
import { useStore } from 'zustand'
import { demoExam, type Exam } from '../data/demoExam.ts'

// roam: jalan di lorong | reading: panel soal + waktu baca | active: mengerjakan station | finished: semua selesai
export type Phase = 'roam' | 'reading' | 'active' | 'finished'
export type StationResult = { no: number; dipakaiMs: number; selesaiDini: boolean }

export type ExamState = {
  exam: Exam
  idx: number // station berikutnya / yang sedang dikerjakan
  phase: Phase
  startedAt: number
  endsAt: number
  results: StationResult[]
  openBrief: (now: number) => void
  start: (now: number) => void
  finish: (now: number, early: boolean) => void
  tick: (now: number) => void
  reset: () => void
}

export const createExamStore = (exam: Exam) => createStore<ExamState>()((set, get) => ({
  exam, idx: 0, phase: 'roam', startedAt: 0, endsAt: 0, results: [],
  reset: () => set({ idx: 0, phase: 'roam', startedAt: 0, endsAt: 0, results: [] }),
  openBrief: (now) => {
    const s = get()
    if (s.phase !== 'roam' || s.idx >= s.exam.stations.length) return
    set({ phase: 'reading', startedAt: now, endsAt: now + s.exam.bacaDetik * 1000 })
  },
  start: (now) => {
    if (get().phase !== 'reading') return
    set({ phase: 'active', startedAt: now, endsAt: now + get().exam.stationDetik * 1000 })
  },
  finish: (now, early) => {
    const s = get()
    if (s.phase !== 'active') return
    const idx = s.idx + 1
    set({
      results: [...s.results, { no: s.exam.stations[s.idx].no, dipakaiMs: Math.min(now, s.endsAt) - s.startedAt, selesaiDini: early }],
      idx, phase: idx >= s.exam.stations.length ? 'finished' : 'roam',
    })
  },
  tick: (now) => {
    const s = get()
    if (now < s.endsAt) return
    if (s.phase === 'reading') s.start(s.endsAt)
    else if (s.phase === 'active') s.finish(s.endsAt, false)
  },
}))

// shortcut: ?cepat = baca 5 s, station 20 s untuk mencoba alur; hapus saat mode Latihan/Tryout (F1)
const quick = typeof location !== 'undefined' && new URLSearchParams(location.search).has('cepat')
export const examStore = createExamStore(quick ? { ...demoExam, bacaDetik: 5, stationDetik: 20 } : demoExam)
export const useExam = <T,>(sel: (s: ExamState) => T) => useStore(examStore, sel)
// dev saja: buka panel/alur ujian dari console atau tes browser (window.__osce.exam.getState().openBrief(Date.now()))
if (import.meta.env?.DEV) { const w = window as unknown as { __osce?: object }; w.__osce = { ...w.__osce, exam: examStore } }
