import { CHARS, OUTFITS } from '../character/loadout.ts'

// Katalog kosmetik (desain §Karakter custom & coin, tabel char_item). Murni; dicek di shop.check.ts.
// Coin hanya kosmetik: tidak pernah memengaruhi skor, timer, hint, akses kasus.
export type Slot = 'face' | 'outfit'
export type Item = { id: string; slot: Slot; ref: string; harga: number } // harga 0 = gratis
export type Wallet = { saldo: number; owned: string[] }

// skin basic gratis: jas apoteker + beberapa karakter manusia
const FREE: Record<Slot, string[]> = { face: ['q', 'a', 'c', 'e', 'i'], outfit: ['apoteker', 'q', 'a'] }
const price = (slot: Slot, ref: string) => {
  if (FREE[slot].includes(ref)) return 0
  return CHARS.find((c) => c.id === ref)?.kulit === null ? 300 : 150 // non-manusia (robot, zombi, …) lebih langka
}
export const itemId = (slot: Slot, ref: string) => `${slot}:${ref}`
export const CATALOG: Item[] = [
  ...CHARS.map((c) => ({ id: itemId('face', c.id), slot: 'face' as const, ref: c.id, harga: price('face', c.id) })),
  ...OUTFITS.map((o) => ({ id: itemId('outfit', o), slot: 'outfit' as const, ref: o, harga: price('outfit', o) })),
]
export const PACKAGES = [{ id: 'kecil', coin: 300 }, { id: 'sedang', coin: 800 }, { id: 'besar', coin: 2000 }] as const

export const owns = (w: Wallet, slot: Slot, ref: string) => { const it = CATALOG.find((i) => i.slot === slot && i.ref === ref); return !!it && (it.harga === 0 || w.owned.includes(it.id)) }

/** Beli item: saldo cukup, belum dimiliki, bukan gratis. Hasil = wallet baru atau pesan galat. */
export function buy(w: Wallet, id: string): Wallet | string {
  const it = CATALOG.find((i) => i.id === id)
  if (!it) return 'Item tidak ditemukan'
  if (it.harga === 0 || w.owned.includes(id)) return 'Item sudah dimiliki'
  if (w.saldo < it.harga) return 'Coin tidak cukup'
  return { saldo: w.saldo - it.harga, owned: [...w.owned, id] }
}
