import { createStore } from 'zustand/vanilla'
import { persist } from 'zustand/middleware'
import { useStore } from 'zustand'

export type Settings = { grafis: 'tinggi' | 'rendah'; suaraBel: boolean; kameraIkuti: boolean }
export const settingsStore = createStore<Settings & { set: (p: Partial<Settings>) => void }>()(
  persist((set) => ({ grafis: 'tinggi', suaraBel: true, kameraIkuti: true, set: (p) => set(p) }), { name: 'osce-settings', version: 1 }),
)
export const useSettings = () => useStore(settingsStore)
