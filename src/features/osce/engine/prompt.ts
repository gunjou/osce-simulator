import { createStore } from 'zustand/vanilla'
import { useStore } from 'zustand'

/** Teks prompt interaksi yang sedang tampil (mis. "Baca soal station 1"), dibaca HUD. */
export const promptStore = createStore<{ label: string | null }>()(() => ({ label: null }))
export const usePrompt = () => useStore(promptStore, (s) => s.label)
