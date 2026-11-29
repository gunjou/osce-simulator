import { createStore } from 'zustand/vanilla'
import { persist } from 'zustand/middleware'
import { useStore } from 'zustand'

// volume 0–100 (%), sensitivitas = pengali kecepatan putar kamera (0,5–2)
export type Settings = { grafis: 'tinggi' | 'rendah'; suaraBel: boolean; volume: number; kameraIkuti: boolean; sensitivitas: number; tampilFps: boolean }
export const settingsStore = createStore<Settings & { set: (p: Partial<Settings>) => void }>()(
  persist((set) => ({ grafis: 'tinggi', suaraBel: true, volume: 80, kameraIkuti: true, sensitivitas: 1, tampilFps: false, set: (p) => set(p) }), { name: 'osce-settings', version: 1 }),
)
export const useSettings = () => useStore(settingsStore)
