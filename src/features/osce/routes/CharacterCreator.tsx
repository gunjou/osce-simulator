import { Group, SidePanel } from '../ui/SidePanel'
import { useEffect, useState } from 'react'
import { Check, Coins, Lock, RotateCcw } from 'lucide-react'
import { CATALOG, itemId, owns, type Slot } from '../state/shop'
import { shopApi, useWallet } from '../state/shopApi'
import { CoinBadge } from '../ui/CoinBadge'
import { thumb } from '../character/thumb'
import { Button } from '../../../components/ui/Button'
import { cn } from '../../../components/ui/cn'
import { DEFAULT_LOADOUT, FACES, HIJAB_COLORS, OUTFITS, PANTS, SKIN_TONES, loadoutStore, useLoadout } from '../character/loadout'

const tile = (on: boolean) => cn('disabled:opacity-40 size-12 rounded-lg border-2 bg-surface outline-none transition-transform focus:ring-2 focus:ring-brand focus:ring-offset-2', on ? 'scale-105 border-brand' : 'border-line hover:scale-105')

// ikon tile blocky (sewarna dengan tile wajah/pakaian): kepala polos, bingkai hijab di atas wajah, sepasang kaki
const HeadIcon = ({ skin }: { skin: string }) => (
  <svg viewBox="0 0 16 16" className="size-full rounded-md" aria-hidden><rect width="16" height="16" fill={skin} /><rect y="0" width="16" height="4" fill="#3d3f4b" />
    <rect x="4" y="7" width="2" height="2" fill="#2a2a31" /><rect x="10" y="7" width="2" height="2" fill="#2a2a31" /><rect x="6" y="11" width="4" height="1" fill="#0003" /></svg>
)
const HijabFrame = ({ hex }: { hex: string }) => (
  <svg viewBox="0 0 16 16" className="absolute inset-0 size-full" aria-hidden><path d="M0 0H16V16H13V5.5H3V16H0Z" fill={hex} /><path d="M3 5.5H13V6.3H3Z" fill="#0002" /></svg>
)
const LegsIcon = ({ hex }: { hex: string }) => (
  <svg viewBox="0 0 16 16" className="size-full rounded-md" aria-hidden><rect width="16" height="16" fill="#e9e6e3" /><rect x="3" y="2" width="10" height="2" fill="#5b3a29" />
    <rect x="3" y="4" width="4.8" height="10" fill={hex} /><rect x="8.2" y="4" width="4.8" height="10" fill={hex} /><rect x="3" y="14" width="10" height="2" fill="#2a2a31" /></svg>
)


/** Buat / ubah karakter: wajah, pakaian, warna kulit, hijab, celana. Skin basic gratis, lainnya dibeli dengan coin (demo). */
export function CharacterCreator({ onDone }: { onDone: () => void }) {
  const l = useLoadout()
  const set = loadoutStore.getState().set
  const human = !!FACES.find((f) => f.id === l.face)?.kulit // robot/zombi/orc: kulit & hijab tidak berlaku
  const wallet = useWallet((w) => w)
  const [want, setWant] = useState<{ slot: Slot; ref: string } | null>(null) // item terkunci yang dipilih: tawarkan beli
  const [err, setErr] = useState('')
  useEffect(() => () => loadoutStore.getState().setPreview(null), []) // keluar: lepas item coba
  const wantItem = want && CATALOG.find((i) => i.id === itemId(want.slot, want.ref))
  // terkunci: tawarkan beli; dimiliki: pakai
  const pick = (slot: Slot, ref: string, apply: () => void) => {
    setErr('')
    const ps = loadoutStore.getState().setPreview
    if (owns(wallet, slot, ref)) { setWant(null); ps(null); apply() } else { setWant({ slot, ref }); ps(slot === 'face' ? { face: ref, skin: FACES.find((f) => f.id === ref)?.kulit ?? l.skin } : { outfit: ref }) }
  }
  const lockBadge = (slot: Slot, ref: string) => !owns(wallet, slot, ref) && (
    <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-0.5 rounded-b-md bg-ink/75 py-0.5 text-[9px] font-extrabold text-accent">
      <Lock className="size-2.5" aria-hidden />{CATALOG.find((i) => i.id === itemId(slot, ref))?.harga}
    </span>
  )
  const buyWant = async () => {
    if (!wantItem || !want) return
    const e = await shopApi.buy(wantItem.id)
    if (e) return setErr(e)
    set(want.slot === 'face' ? { face: want.ref, skin: FACES.find((f) => f.id === want.ref)?.kulit ?? l.skin } : { outfit: want.ref })
    setWant(null)
    loadoutStore.getState().setPreview(null)
  }

  return (
    // karakter 3D di scene = pratinjau langsung
    <SidePanel title="Karakter" accent="kamu" onBack={onDone}
      footer={<>
        {wantItem && (
          <div className="mb-2 rounded-lg border border-accent bg-accent-50 p-2 text-sm" role="status">
            <p className="font-bold">{want!.slot === 'face' ? 'Wajah' : 'Pakaian'} terkunci · <Coins className="inline size-3.5" aria-hidden /> {wantItem.harga}</p>
            {err && <p className="text-xs font-semibold text-brand" role="alert">{err}</p>}
            <div className="mt-1.5 flex gap-2">
              <Button size="sm" className="flex-1" onClick={buyWant} disabled={wallet.saldo < wantItem.harga}>Beli & pakai</Button>
              <Button size="sm" variant="secondary" onClick={() => { setWant(null); loadoutStore.getState().setPreview(null) }}>Batal</Button>
            </div>
          </div>
        )}
        <div className="flex gap-2">
          <Button className="flex-1" onClick={() => wantItem ? setErr('Item yang dicoba belum dibeli. Beli dulu, atau Batal untuk kembali ke skin sebelumnya.') : onDone()}><Check className="size-4" aria-hidden />Simpan</Button>
          <Button variant="secondary" onClick={() => set(DEFAULT_LOADOUT)} aria-label="Kembalikan ke awal"><RotateCcw className="size-4" aria-hidden /></Button>
        </div>
        <p className="mt-1.5 flex items-center justify-between text-xs text-fg-subtle"><span className="short:hidden">Tersimpan otomatis di perangkat ini.</span><CoinBadge className="px-2 py-0.5 text-xs" /></p>
      </>}>
          <Group title={`Wajah · ${FACES.length} karakter`}>
            {FACES.map((f, i) => (
              <button key={f.id} type="button" aria-label={`Wajah ${i + 1}${owns(wallet, 'face', f.id) ? '' : ' (terkunci)'}`} aria-pressed={l.face === f.id} onClick={() => pick('face', f.id, () => set({ face: f.id, skin: f.kulit ?? l.skin }))}
                className={cn(tile(want?.slot === 'face' ? want.ref === f.id : l.face === f.id), 'relative')} style={thumb(f.id, 'wajah')}>{lockBadge('face', f.id)}</button>
            ))}
          </Group>
          <Group title="Pakaian">
            {OUTFITS.map((o, i) => (
              <button key={o} type="button" aria-label={(o === 'apoteker' ? 'Jas apoteker' : `Pakaian ${i}`) + (owns(wallet, 'outfit', o) ? '' : ' (terkunci)')} aria-pressed={(l.outfit ?? 'apoteker') === o} onClick={() => pick('outfit', o, () => set({ outfit: o }))}
                className={cn(tile(want?.slot === 'outfit' ? want.ref === o : (l.outfit ?? 'apoteker') === o), 'relative h-14')} style={thumb(o, 'badan')}>{lockBadge('outfit', o)}</button>
            ))}
          </Group>
          <Group title="Warna kulit">
            {SKIN_TONES.map((c, i) => (
              <button key={c} type="button" title={`Warna kulit ${i + 1}`} aria-label={`Warna kulit ${i + 1}`} aria-pressed={l.skin === c} disabled={!human} onClick={() => set({ skin: c })} className={tile(l.skin === c)}>
                <HeadIcon skin={c} />
              </button>
            ))}
          </Group>
          <Group title="Penutup kepala">
            {[{ hex: null, nama: 'Tanpa hijab' }, ...HIJAB_COLORS.map((h) => ({ hex: h.hex, nama: `Hijab ${h.nama.toLowerCase()}` }))].map((h) => (
              <button key={h.nama} type="button" title={h.nama} aria-label={h.nama} aria-pressed={l.hijab === h.hex} disabled={!human} onClick={() => set({ hijab: h.hex })}
                className={cn(tile(l.hijab === h.hex), 'relative overflow-hidden')} style={thumb(l.face, 'wajah')}>
                {h.hex && <HijabFrame hex={h.hex} />}
              </button>
            ))}
          </Group>
          <Group title="Warna celana (celana gelap)">
            {PANTS.map((p) => (
              <button key={p.nama} type="button" title={p.nama} aria-label={`Celana ${p.nama.toLowerCase()}`} aria-pressed={l.pants === p.hex} onClick={() => set({ pants: p.hex })} className={tile(l.pants === p.hex)}>
                <LegsIcon hex={p.hex ?? '#2a2a31'} />
              </button>
            ))}
          </Group>
    </SidePanel>
  )
}
