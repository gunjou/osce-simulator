import { createStore } from 'zustand/vanilla'
import { useStore } from 'zustand'
import { demoExam, type Exam } from '../data/demoExam.ts'
import { scoreStation, type StationScore } from './scoring.ts'

// roam: jalan di lorong (setelah station pertama: endsAt = akhir jeda pindah station, lalu soal dibuka otomatis) | reading: panel soal + waktu baca | active: mengerjakan station | finished: semua selesai
export type Phase = 'roam' | 'reading' | 'active' | 'finished'
export type StationResult = { no: number; dipakaiMs: number; selesaiDini: boolean; nilai?: StationScore }
// event log (desain osce_event_log): append-only; F1 dikirim ke server
export type ExamEvent = { station: number; tMs: number; tipe: string; tags: string[] }

export type ExamState = {
  exam: Exam
  idx: number // station berikutnya / yang sedang dikerjakan
  phase: Phase
  startedAt: number
  endsAt: number
  results: StationResult[]
  events: ExamEvent[]
  log: (tipe: string, tags: string[], now: number) => void
  openBrief: (now: number) => void
  start: (now: number) => void
  finish: (now: number, early: boolean) => void
  tick: (now: number) => void
  reset: () => void
}

export const createExamStore = (exam: Exam) => createStore<ExamState>()((set, get) => ({
  exam, idx: 0, phase: 'roam', startedAt: 0, endsAt: 0, results: [], events: [],
  reset: () => set({ idx: 0, phase: 'roam', startedAt: 0, endsAt: 0, results: [], events: [] }),
  log: (tipe, tags, now) => {
    const s = get()
    if (s.phase !== 'active') return // hanya aksi selama station berjalan
    set({ events: [...s.events, { station: s.exam.stations[s.idx].no, tMs: now - s.startedAt, tipe, tags }] })
  },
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
    const st = s.exam.stations[s.idx]
    const rubrik = st.scenario?.rubrik
    // shortcut: scoring di browser (F0 saja); F1 pindah ke server
    const nilai = rubrik && scoreStation(rubrik, s.events.filter((e) => e.station === st.no).map((e) => e.tags))
    set({
      results: [...s.results, { no: st.no, dipakaiMs: Math.min(now, s.endsAt) - s.startedAt, selesaiDini: early, ...(nilai && { nilai }) }],
      idx, phase: idx >= s.exam.stations.length ? 'finished' : 'roam', endsAt: now + s.exam.jedaDetik * 1000,
    })
  },
  tick: (now) => {
    const s = get()
    if (now < s.endsAt) return
    if (s.phase === 'reading') s.start(s.endsAt)
    else if (s.phase === 'active') s.finish(s.endsAt, false)
    else if (s.phase === 'roam' && s.idx > 0) s.openBrief(s.endsAt) // jeda habis: bel, waktu baca station berikutnya dimulai
  },
}))

// shortcut: ?cepat = baca 5 s, station 20 s, jeda 10 s untuk mencoba alur; hapus saat mode Latihan/Tryout (F1)
const quick = typeof location !== 'undefined' && new URLSearchParams(location.search).has('cepat')
export const examStore = createExamStore(quick ? { ...demoExam, bacaDetik: 5, stationDetik: 20, jedaDetik: 10 } : demoExam)
export const useExam = <T,>(sel: (s: ExamState) => T) => useStore(examStore, sel)
// dev saja: buka panel/alur ujian dari console atau tes browser (window.__osce.exam.getState().openBrief(Date.now()))
if (import.meta.env?.DEV) { const w = window as unknown as { __osce?: object }; w.__osce = { ...w.__osce, exam: examStore } }
