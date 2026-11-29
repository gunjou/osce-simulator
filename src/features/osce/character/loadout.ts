import { createStore } from 'zustand/vanilla'
import { persist } from 'zustand/middleware'
import { useStore } from 'zustand'

// Pilihan kustomisasi gratis (desain §Karakter custom). Simpan lokal dulu; server (char_loadout) di F1.
export const FACES = [
  { id: 'q', nama: 'Wajah 1', kulit: '#8d5641' },
  { id: 'b', nama: 'Wajah 2', kulit: '#8d5641' },
  { id: 'f', nama: 'Wajah 3', kulit: '#8d5641' },
  { id: 'e', nama: 'Wajah 4', kulit: '#f6d1a5' },
  { id: 'c', nama: 'Wajah 5', kulit: '#f6d1a5' },
  { id: 'i', nama: 'Wajah 6', kulit: '#f6d1a5' },
  { id: 'j', nama: 'Wajah 7', kulit: '#f6d1a5' },
  { id: 'k', nama: 'Wajah 8', kulit: '#f6d1a5' },
  { id: 'a', nama: 'Wajah 9', kulit: '#f6d1a5' },
  { id: 'm', nama: 'Wajah 10', kulit: '#cc8860' },
] as const
export const SKIN_TONES = ['#f6d1a5', '#e3b58a', '#cc8860', '#a8714f', '#8d5641', '#5e3a2b'] as const
export const HIJAB_COLORS = [
  { hex: '#115e59', nama: 'Hijau tua' }, { hex: '#1e3a8a', nama: 'Biru dongker' },
  { hex: '#531d1d', nama: 'Marun' }, { hex: '#e9e6e3', nama: 'Putih tulang' },
] as const
export const PANTS = [
  { hex: null, nama: 'Hitam' }, { hex: '#1e3a8a', nama: 'Dongker' },
  { hex: '#57534e', nama: 'Abu' }, { hex: '#a8a29e', nama: 'Krem' },
] as const

export type Loadout = { face: string; skin: string; hijab: string | null; pants: string | null }
export const DEFAULT_LOADOUT: Loadout = { face: 'q', skin: '#8d5641', hijab: null, pants: null }

export const loadoutStore = createStore<{ loadout: Loadout; set: (p: Partial<Loadout>) => void }>()(
  persist((set) => ({ loadout: DEFAULT_LOADOUT, set: (p) => set((s) => ({ loadout: { ...s.loadout, ...p } })) }),
    { name: 'osce-loadout', version: 1 }),
)
export const useLoadout = () => useStore(loadoutStore, (s) => s.loadout)
