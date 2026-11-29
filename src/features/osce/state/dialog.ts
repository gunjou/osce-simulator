import { createStore } from 'zustand/vanilla'
import { useStore } from 'zustand'
import type { RubricItem } from './scoring.ts'

// Semua station = menu aksi terbuka (Konseling: dengan pasien; Racik/Distribusi/Pembuatan: di meja kerja, `meja`) (desain §Model data, DECISIONS §Ujian). Murni + store; dicek di dialog.check.ts.
// F5: chat AI menggantikan menu dan memetakan pesan ke tag yang sama, rubrik tidak berubah.
export type Aksi = { id: string; kategori: string; text: string; jawaban: string; tags?: string[]; akhir?: boolean }
export type Scenario = { pasien?: { nama: string; usia: number; avatar: string }; meja?: string; keluhan_awal: string; aksi: Aksi[]; rubrik: RubricItem[] }

/** Daftar masalah kasus (dipakai juga nanti untuk validasi CMS). Kosong = valid. */
export function validateScenario(s: Scenario): string[] {
  const err: string[] = []
  const ids = new Set<string>()
  for (const a of s.aksi) {
    if (ids.has(a.id)) err.push(`aksi "${a.id}" ganda`)
    ids.add(a.id)
    if (!a.kategori || !a.text || !a.jawaban) err.push(`aksi "${a.id}" belum lengkap`)
  }
  if (!s.aksi.some((a) => a.akhir)) err.push('tidak ada aksi penutup (akhir)')
  if (!s.pasien === !s.meja) err.push('isi tepat satu: pasien atau meja')
  const tags = new Set(s.aksi.flatMap((a) => a.tags ?? []))
  for (const it of s.rubrik) {
    const r = it.rule
    const used = r.type === 'has_event' ? [r.tag] : r.type === 'order_before' ? [r.a, r.b] : r.tags
    for (const t of used) if (!tags.has(t)) err.push(`rubrik "${it.aspek}": tag "${t}" tidak dipakai aksi mana pun`)
  }
  return err
}

/** Kategori aksi sesuai urutan kemunculan pertama. */
export const categories = (s: Scenario) => [...new Set(s.aksi.map((a) => a.kategori))]

type DialogState = {
  scenario: Scenario | null
  open: boolean
  reply: string // ucapan pasien terakhir
  ended: boolean // aksi penutup sudah dipilih
  picked: { id: string; tags: string[] }[] // bahan event log `dialog_choice`
  start: (s: Scenario) => void
  ask: (id: string) => void
  close: () => void
  reset: () => void
}

const empty = { scenario: null, open: false, reply: '', ended: false, picked: [] }
export const createDialogStore = () => createStore<DialogState>()((set, get) => ({
  ...empty,
  // dibuka lagi = lanjut percakapan yang sama
  start: (scenario) => set((s) => s.scenario === scenario ? { open: true } : { ...empty, scenario, open: true, reply: scenario.keluhan_awal }),
  ask: (id) => {
    const { scenario, open, ended, picked } = get()
    const a = scenario?.aksi.find((x) => x.id === id)
    if (!a || !open || ended) return
    set({ reply: a.jawaban, ended: !!a.akhir, picked: [...picked, { id, tags: a.tags ?? [] }] })
  },
  close: () => set({ open: false }),
  reset: () => set(empty),
}))

export const dialogStore = createDialogStore()
export const useDialog = <T,>(sel: (s: DialogState) => T) => useStore(dialogStore, sel)
// dev saja: buka/isi percakapan dari console atau tes browser (window.__osce.dialog)
if (import.meta.env?.DEV) { const w = window as unknown as { __osce?: object }; w.__osce = { ...w.__osce, dialog: dialogStore } }
