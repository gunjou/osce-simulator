import { useRef, type ReactNode } from 'react'
import { useArrowNav } from '../ui/useArrowNav'
import { ArrowLeft, Check, RotateCcw } from 'lucide-react'
import { tex } from '../character/composeSkin'
import { Button } from '../../../components/ui/Button'
import { cn } from '../../../components/ui/cn'
import { DEFAULT_LOADOUT, FACES, HIJAB_COLORS, OUTFITS, PANTS, SKIN_TONES, loadoutStore, useLoadout } from '../character/loadout'

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-4 first:border-0 first:pt-0">
      <legend className="float-left mb-2 w-full text-xs font-bold tracking-widest text-highlight uppercase">{title}</legend>
      <div className="clear-both flex flex-wrap gap-2">{children}</div>
    </fieldset>
  )
}

// potongan atlas 1024 px sebagai thumbnail: wajah depan [128,128,256,256], badan depan [96,784,224,928]
const thumb = (id: string, part: 'wajah' | 'badan') => ({
  backgroundImage: `url(${tex(id)})`, imageRendering: 'pixelated' as const,
  ...(part === 'wajah' ? { backgroundSize: '800% 800%', backgroundPosition: '14.29% 14.29%' } : { backgroundSize: '800% 711.1%', backgroundPosition: '10.71% 89.09%' }),
})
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


/** Buat / ubah karakter: wajah, warna kulit, hijab, celana. Item gratis (desain §Karakter custom). */
export function CharacterCreator({ onDone }: { onDone: () => void }) {
  const l = useLoadout()
  const set = loadoutStore.getState().set
  const panel = useRef<HTMLElement>(null)
  const human = !!FACES.find((f) => f.id === l.face)?.kulit // robot/zombi/orc: kulit & hijab tidak berlaku
  useArrowNav(panel, onDone) // panah antar pilihan, Esc = kembali ke menu

  return (
    // panel kiri; karakter 3D di scene = pratinjau langsung
    <div className="absolute inset-y-0 left-0 z-40 flex">
      <section ref={panel} className="tone-light w-80 shrink-0 overflow-auto bg-bg/95 p-5 pl-safe md:w-96 md:p-6 md:pl-safe short:py-3" aria-label="Pilihan karakter">
        <div className="mb-4 flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onDone} aria-label="Kembali ke menu"><ArrowLeft className="size-4" aria-hidden /></Button>
          <h1 className="text-lg font-bold tracking-tight text-fg">Karakter <span className="text-brand">kamu</span></h1>
        </div>
        <div className="space-y-4">
          <Group title={`Wajah · ${FACES.length} karakter`}>
            {FACES.map((f, i) => (
              <button key={f.id} type="button" aria-label={`Wajah ${i + 1}`} aria-pressed={l.face === f.id} onClick={() => set({ face: f.id, skin: f.kulit ?? l.skin })}
                className={tile(l.face === f.id)} style={thumb(f.id, 'wajah')} />
            ))}
          </Group>
          <Group title="Pakaian">
            {OUTFITS.map((o, i) => (
              <button key={o} type="button" aria-label={o === 'apoteker' ? 'Jas apoteker' : `Pakaian ${i}`} aria-pressed={(l.outfit ?? 'apoteker') === o} onClick={() => set({ outfit: o })}
                className={cn(tile((l.outfit ?? 'apoteker') === o), 'h-14')} style={thumb(o, 'badan')} />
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
        </div>
        <div className="mt-6 flex gap-2">
          <Button className="flex-1" onClick={onDone}><Check className="size-4" aria-hidden />Simpan</Button>
          <Button variant="secondary" onClick={() => set(DEFAULT_LOADOUT)} aria-label="Kembalikan ke awal"><RotateCcw className="size-4" aria-hidden /></Button>
        </div>
        <p className="mt-2 text-xs text-fg-subtle">Tersimpan otomatis di perangkat ini.</p>
      </section>
    </div>
  )
}
