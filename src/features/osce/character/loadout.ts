import { createStore } from 'zustand/vanilla'
import { persist } from 'zustand/middleware'
import { useStore } from 'zustand'

// Pilihan kustomisasi gratis (desain §Karakter custom). Simpan lokal dulu; server (char_loadout) di F1.
// Semua karakter Kenney Blocky (a–r). kulit = warna kulit kepala (null = bukan manusia: robot, zombi, orc …,
// warna kulit & hijab tidak berlaku). badan = warna kulit tangan bila beda dari kepala.
export const CHARS = [
  { id: 'a', kulit: '#f6d1a5', badan: '#cd8961' }, { id: 'b', kulit: '#8d5641' }, { id: 'c', kulit: '#f6d1a5' },
  { id: 'd', kulit: null }, { id: 'e', kulit: '#f6d1a5' }, { id: 'f', kulit: '#8d5641' },
  { id: 'g', kulit: null }, { id: 'h', kulit: null }, { id: 'i', kulit: '#f6d1a5' },
  { id: 'j', kulit: '#f6d1a5' }, { id: 'k', kulit: '#f6d1a5' }, { id: 'l', kulit: null },
  { id: 'm', kulit: '#cc8860' }, { id: 'n', kulit: null }, { id: 'o', kulit: null },
  { id: 'p', kulit: '#f6d1a5' }, { id: 'q', kulit: '#8d5641' }, { id: 'r', kulit: '#f6d1a5' },
] as { id: string; kulit: string | null; badan?: string }[]
export const FACES = CHARS
/** Pakaian: jas apoteker (default) + badan semua karakter Kenney. */
export const OUTFITS = ['apoteker', ...CHARS.map((c) => c.id)]
export const SKIN_TONES = ['#f6d1a5', '#e3b58a', '#cc8860', '#a8714f', '#8d5641', '#5e3a2b'] as const
export const HIJAB_COLORS = [
  { hex: '#115e59', nama: 'Hijau tua' }, { hex: '#1e3a8a', nama: 'Biru dongker' },
  { hex: '#531d1d', nama: 'Marun' }, { hex: '#e9e6e3', nama: 'Putih tulang' },
] as const
export const PANTS = [
  { hex: null, nama: 'Hitam' }, { hex: '#1e3a8a', nama: 'Dongker' },
  { hex: '#57534e', nama: 'Abu' }, { hex: '#a8a29e', nama: 'Krem' },
] as const

export type Loadout = { face: string; skin: string; hijab: string | null; pants: string | null; outfit?: string } // outfit kosong = apoteker (data lama)
export const DEFAULT_LOADOUT: Loadout = { face: 'q', skin: '#8d5641', hijab: null, pants: null, outfit: 'apoteker' }

// preview = coba item terkunci di karakter 3D tanpa menyimpan (Toko/Karakter); tidak dipersist
export const loadoutStore = createStore<{ loadout: Loadout; preview: Partial<Loadout> | null; set: (p: Partial<Loadout>) => void; setPreview: (p: Partial<Loadout> | null) => void }>()(
  persist((set) => ({ loadout: DEFAULT_LOADOUT, preview: null, set: (p) => set((s) => ({ loadout: { ...s.loadout, ...p } })), setPreview: (preview) => set({ preview }) }),
    { name: 'osce-loadout', version: 1, partialize: (s) => ({ loadout: s.loadout }) }),
)
export const useLoadout = () => useStore(loadoutStore, (s) => s.loadout)
/** Loadout yang ditampilkan di scene: tersimpan + item yang sedang dicoba. */
export const useShownLoadout = () => {
  const l = useLoadout(), p = useStore(loadoutStore, (s) => s.preview)
  return p ? { ...l, ...p } : l
}
