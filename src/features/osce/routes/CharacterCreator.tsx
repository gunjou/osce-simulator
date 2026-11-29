import { useRef, type ReactNode } from 'react'
import { useArrowNav } from '../ui/useArrowNav'
import { ArrowLeft, Check, RotateCcw } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { cn } from '../../../components/ui/cn'
import { DEFAULT_LOADOUT, FACES, HIJAB_COLORS, PANTS, SKIN_TONES, loadoutStore, useLoadout } from '../character/loadout'

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-4 first:border-0 first:pt-0">
      <legend className="float-left mb-2 w-full text-xs font-bold tracking-widest text-highlight uppercase">{title}</legend>
      <div className="clear-both flex flex-wrap gap-2">{children}</div>
    </fieldset>
  )
}

const chip = (on: boolean) => cn('h-10 rounded-lg border px-3 outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 text-sm font-semibold transition-colors', on ? 'border-brand bg-brand-50 text-brand' : 'border-line text-fg-muted hover:bg-surface')
const swatch = (on: boolean) => cn('relative size-10 rounded-lg border-2 outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 transition-transform', on ? 'scale-105 border-brand' : 'border-line hover:scale-105')

/** Buat / ubah karakter: wajah, warna kulit, hijab, celana. Item gratis (desain §Karakter custom). */
export function CharacterCreator({ onDone }: { onDone: () => void }) {
  const l = useLoadout()
  const set = loadoutStore.getState().set
  const panel = useRef<HTMLElement>(null)
  useArrowNav(panel, onDone) // panah antar pilihan, Esc = kembali ke menu

  return (
    // panel kiri; karakter 3D di scene = pratinjau langsung
    <div className="absolute inset-y-0 left-0 z-40 flex">
      <section ref={panel} className="tone-light w-80 shrink-0 overflow-auto bg-bg/95 p-5 md:w-96 md:p-6" aria-label="Pilihan karakter">
        <div className="mb-4 flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onDone} aria-label="Kembali ke menu"><ArrowLeft className="size-4" aria-hidden /></Button>
          <h1 className="text-lg font-bold tracking-tight text-fg">Karakter <span className="text-brand">kamu</span></h1>
        </div>
        <div className="space-y-4">
          <Group title="Wajah">
            {FACES.map((f) => (
              <button key={f.id} type="button" aria-label={f.nama} aria-pressed={l.face === f.id} onClick={() => set({ face: f.id, skin: f.kulit })} className={chip(l.face === f.id)}>
                {f.nama.replace('Wajah ', '')}
              </button>
            ))}
          </Group>
          <Group title="Warna kulit">
            {SKIN_TONES.map((c, i) => (
              <button key={c} type="button" aria-pressed={l.skin === c} aria-label={`Warna kulit ${i + 1}`} onClick={() => set({ skin: c })} className={swatch(l.skin === c)} style={{ background: c }}>
                {l.skin === c && <Check className="absolute inset-0 m-auto size-4 text-white drop-shadow" aria-hidden />}
              </button>
            ))}
          </Group>
          <Group title="Penutup kepala">
            <button type="button" aria-pressed={!l.hijab} onClick={() => set({ hijab: null })} className={chip(!l.hijab)}>Tanpa</button>
            {HIJAB_COLORS.map((h) => (
              <button key={h.hex} type="button" aria-pressed={l.hijab === h.hex} onClick={() => set({ hijab: h.hex })} className={cn(chip(l.hijab === h.hex), 'flex items-center gap-2')}>
                <span className="size-4 rounded-sm border border-line" style={{ background: h.hex }} aria-hidden />Hijab {h.nama.toLowerCase()}
              </button>
            ))}
          </Group>
          <Group title="Atasan">
            <span className={chip(true)}><span className="inline-flex h-full items-center">Jas apoteker putih</span></span>
            <span className="self-center text-xs text-fg-subtle">Desain jas lain menyusul di Toko.</span>
          </Group>
          <Group title="Celana">
            {PANTS.map((p) => (
              <button key={p.nama} type="button" aria-pressed={l.pants === p.hex} onClick={() => set({ pants: p.hex })} className={cn(chip(l.pants === p.hex), 'flex items-center gap-2')}>
                <span className="size-4 rounded-sm border border-line" style={{ background: p.hex ?? '#2a2a31' }} aria-hidden />{p.nama}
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
