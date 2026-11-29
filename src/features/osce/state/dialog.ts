import { createStore } from 'zustand/vanilla'
import { useStore } from 'zustand'

// Dialog tree kasus Konseling (desain §Model data, scenario_json). Murni + store; dicek di dialog.check.ts.
export type Choice = { text: string; tags?: string[]; next?: string }
export type DialogNode = { npc: string; choices: Choice[] }
export type Dialog = { start: string; nodes: Record<string, DialogNode> }
export type Scenario = { pasien: { nama: string; usia: number; avatar: string }; keluhan_awal: string; dialog: Dialog }

/** Daftar masalah tree (node awal/tujuan hilang). Kosong = valid. Dipakai juga nanti untuk validasi CMS. */
export function validateDialog(d: Dialog): string[] {
  const err: string[] = []
  if (!d.nodes[d.start]) err.push(`start "${d.start}" tidak ada`)
  for (const [id, n] of Object.entries(d.nodes))
    n.choices.forEach((c, i) => { if (c.next && !d.nodes[c.next]) err.push(`${id}.choices[${i}].next "${c.next}" tidak ada`) })
  return err
}

type DialogState = {
  scenario: Scenario | null
  node: string | null // null = tertutup
  picked: { node: string; choice: number; tags: string[] }[] // bahan event log `dialog_choice`
  open: (s: Scenario) => void
  choose: (i: number) => void
  close: () => void
  reset: () => void
}

export const createDialogStore = () => createStore<DialogState>()((set, get) => ({
  scenario: null, node: null, picked: [],
  // percakapan dilanjutkan dari node terakhir bila dibuka lagi
  open: (scenario) => set((s) => ({ scenario, node: s.scenario === scenario && s.picked.length ? lastNode(s) : scenario.dialog.start })),
  choose: (i) => {
    const { scenario, node, picked } = get()
    const c = node && scenario?.dialog.nodes[node]?.choices[i]
    if (!c || !node) return
    set({ node: c.next ?? null, picked: [...picked, { node, choice: i, tags: c.tags ?? [] }] })
  },
  close: () => set({ node: null }),
  reset: () => set({ scenario: null, node: null, picked: [] }),
}))
const lastNode = (s: DialogState) => {
  const p = s.picked.at(-1)!
  return s.scenario!.dialog.nodes[p.node].choices[p.choice].next ?? s.scenario!.dialog.start
}

export const dialogStore = createDialogStore()
export const useDialog = <T,>(sel: (s: DialogState) => T) => useStore(dialogStore, sel)
