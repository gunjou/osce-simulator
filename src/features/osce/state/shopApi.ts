import { createStore } from 'zustand/vanilla'
import { persist } from 'zustand/middleware'
import { useStore } from 'zustand'
import { DEFAULT_LOADOUT, loadoutStore } from '../character/loadout'
import { PACKAGES, buy, owns, type Wallet } from './shop'

// shortcut: API tiruan — saldo & kepemilikan di localStorage, top-up tanpa pembayaran.
// F3: ganti isi fungsi di bawah dengan fetch ke Flask `shop` (wallet, ledger, payment_order); UI tidak berubah.
const walletStore = createStore<Wallet>()(persist((): Wallet => ({ saldo: 500, owned: [] }), { name: 'osce-shop-demo', version: 1 }))
export const useWallet = <T,>(sel: (w: Wallet) => T) => useStore(walletStore, sel)

export const shopApi = {
  async buy(id: string): Promise<string | null> {
    const r = buy(walletStore.getState(), id)
    if (typeof r === 'string') return r
    walletStore.setState(r)
    return null
  },
  async topup(paket: (typeof PACKAGES)[number]['id']): Promise<void> {
    const p = PACKAGES.find((x) => x.id === paket)!
    walletStore.setState((w) => ({ saldo: w.saldo + p.coin }))
  },
}

// karakter tersimpan memakai item yang tidak dimiliki (mis. dipilih sebelum toko ada): kembali ke skin basic
const l = loadoutStore.getState().loadout, w = walletStore.getState()
if (!owns(w, 'face', l.face)) loadoutStore.getState().set({ face: DEFAULT_LOADOUT.face, skin: DEFAULT_LOADOUT.skin })
if (!owns(w, 'outfit', l.outfit ?? 'apoteker')) loadoutStore.getState().set({ outfit: DEFAULT_LOADOUT.outfit })
