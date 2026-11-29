import { createStore } from 'zustand/vanilla'
import { useStore } from 'zustand'

/** Adegan siap dimainkan (karakter sudah tampil) — menutup layar loading. */
export const readyStore = createStore<{ ready: boolean }>()(() => ({ ready: false }))
export const useReady = () => useStore(readyStore, (s) => s.ready)
