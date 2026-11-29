import { useEffect, useState } from 'react'
import { Check, Coins, Eye } from 'lucide-react'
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
  const [trying, setTrying] = useState<string | null>(null)
  const look = (it: Item) => it.slot === 'face' ? { face: it.ref, skin: FACES.find((f) => f.id === it.ref)?.kulit ?? l.skin } : { outfit: it.ref }
  const tryOn = (it: Item | null) => { setTrying(it?.id ?? null); loadoutStore.getState().setPreview(it && look(it)) }
  useEffect(() => () => loadoutStore.getState().setPreview(null), []) // keluar Toko: lepas item coba
  const wear = (it: Item) => loadoutStore.getState().set(look(it))
  const worn = (it: Item) => (it.slot === 'face' ? l.face : l.outfit ?? 'apoteker') === it.ref
  const buy = async (it: Item) => { const e = await shopApi.buy(it.id); setMsg(e ?? 'Berhasil dibeli'); if (!e) { tryOn(null); wear(it) } }
  const premium = (slot: Item['slot']) => CATALOG.filter((i) => i.slot === slot && i.harga > 0)

  const card = (it: Item) => {
    const has = owned.includes(it.id)
    return (
      <div key={it.id} className={cn('flex w-[calc(50%-0.25rem)] flex-col items-center gap-1 rounded-lg border bg-surface p-2', trying === it.id ? 'border-brand ring-2 ring-brand/30' : 'border-line')}>
        <span className={cn('size-12 rounded-md', it.slot === 'outfit' && 'h-14')} style={thumb(it.ref, it.slot === 'face' ? 'wajah' : 'badan')} aria-hidden />
        <span className="text-xs font-bold">{it.slot === 'face' ? 'Wajah' : 'Pakaian'} {it.ref.toUpperCase()}</span>
        {has
          ? <Button size="sm" variant="secondary" className="w-full" disabled={worn(it)} onClick={() => { tryOn(null); wear(it) }}>{worn(it) ? <><Check className="size-3.5" aria-hidden />Dipakai</> : 'Pakai'}</Button>
          : <div className="flex w-full gap-1">
            <Button size="sm" variant="secondary" onClick={() => tryOn(trying === it.id ? null : it)} aria-pressed={trying === it.id} aria-label={`Coba ${it.slot === 'face' ? 'wajah' : 'pakaian'} ${it.ref.toUpperCase()}`}
              className={cn('px-2', trying === it.id && 'border-brand text-brand')}><Eye className="size-3.5" aria-hidden /></Button>
            <Button size="sm" className="flex-1" onClick={() => buy(it)} aria-label={`Beli ${it.slot === 'face' ? 'wajah' : 'pakaian'} ${it.ref.toUpperCase()} ${it.harga} coin`}><Coins className="size-3.5" aria-hidden />{it.harga}</Button>
          </div>}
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
