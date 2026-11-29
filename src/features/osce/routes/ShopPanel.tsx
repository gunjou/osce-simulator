import { useState } from 'react'
import { Check, Coins } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { cn } from '../../../components/ui/cn'
import { FACES, loadoutStore, useLoadout } from '../character/loadout'
import { thumb } from '../character/thumb'
import { CATALOG, PACKAGES, type Item } from '../state/shop'
import { shopApi, useWallet } from '../state/shopApi'
import { CoinBadge } from '../ui/CoinBadge'
import { Group, SidePanel } from '../ui/SidePanel'

/** Toko kosmetik (prototipe): beli skin terkunci dengan coin, top-up demo tanpa pembayaran. Karakter di scene = pratinjau. */
export function ShopPanel({ onBack }: { onBack: () => void }) {
  const owned = useWallet((w) => w.owned)
  const l = useLoadout()
  const [msg, setMsg] = useState('')
  const wear = (it: Item) => loadoutStore.getState().set(it.slot === 'face' ? { face: it.ref, skin: FACES.find((f) => f.id === it.ref)?.kulit ?? l.skin } : { outfit: it.ref })
  const worn = (it: Item) => (it.slot === 'face' ? l.face : l.outfit ?? 'apoteker') === it.ref
  const buy = async (it: Item) => { const e = await shopApi.buy(it.id); setMsg(e ?? 'Berhasil dibeli'); if (!e) wear(it) }
  const premium = (slot: Item['slot']) => CATALOG.filter((i) => i.slot === slot && i.harga > 0)

  const card = (it: Item) => {
    const has = owned.includes(it.id)
    return (
      <div key={it.id} className="flex w-[calc(50%-0.25rem)] flex-col items-center gap-1 rounded-lg border border-line bg-surface p-2">
        <span className={cn('size-12 rounded-md', it.slot === 'outfit' && 'h-14')} style={thumb(it.ref, it.slot === 'face' ? 'wajah' : 'badan')} aria-hidden />
        <span className="text-xs font-bold">{it.slot === 'face' ? 'Wajah' : 'Pakaian'} {it.ref.toUpperCase()}</span>
        {has
          ? <Button size="sm" variant="secondary" className="w-full" disabled={worn(it)} onClick={() => wear(it)}>{worn(it) ? <><Check className="size-3.5" aria-hidden />Dipakai</> : 'Pakai'}</Button>
          : <Button size="sm" className="w-full" onClick={() => buy(it)} aria-label={`Beli ${it.slot === 'face' ? 'wajah' : 'pakaian'} ${it.ref.toUpperCase()} ${it.harga} coin`}><Coins className="size-3.5" aria-hidden />{it.harga}</Button>}
      </div>
    )
  }

  return (
    <SidePanel title="Toko" accent="kosmetik" onBack={onBack}
      footer={<>
        <div className="flex items-center justify-between"><span className="text-sm font-bold">Saldo</span><CoinBadge /></div>
        <p className="mt-1 text-xs text-fg-subtle" role="status">{msg || 'Coin hanya untuk tampilan, tidak memengaruhi skor.'}</p>
      </>}>
      <Group title="Isi coin · demo, tanpa pembayaran">
        {PACKAGES.map((p) => (
          <Button key={p.id} size="sm" variant="secondary" onClick={async () => { await shopApi.topup(p.id); setMsg(`+${p.coin} coin (demo)`) }}>
            <Coins className="size-3.5" aria-hidden />+{p.coin}
          </Button>
        ))}
      </Group>
      <Group title="Wajah premium">{premium('face').map(card)}</Group>
      <Group title="Pakaian premium">{premium('outfit').map(card)}</Group>
    </SidePanel>
  )
}
