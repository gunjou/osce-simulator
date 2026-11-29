import { useEffect } from 'react'
import { X } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { cn } from '../../../components/ui/cn'
import { useSettings } from '../state/settings'

function Choice<T extends string | boolean>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; t: string }[]; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-fg">{label}</legend>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {options.map((o) => (
          <button key={String(o.v)} type="button" aria-pressed={value === o.v} onClick={() => onChange(o.v)}
            className={cn('h-10 rounded-lg border text-sm font-semibold transition-colors', value === o.v ? 'border-brand bg-brand-50 text-brand' : 'border-line text-fg-muted hover:bg-surface')}>
            {o.t}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

/** Pengaturan permainan (tersimpan lokal). */
export function SettingsDialog({ onClose }: { onClose: () => void }) {
  const s = useSettings()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" role="dialog" aria-modal="true" aria-labelledby="set-title" onClick={onClose}>
      <div className="tone-light w-full max-w-sm rounded-xl border border-line bg-bg p-6 shadow-[0_24px_48px_-24px_rgb(31_26_26/0.45)]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 id="set-title" className="text-lg font-bold tracking-tight text-fg">Pengaturan</h2>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Tutup"><X className="size-4" aria-hidden /></Button>
        </div>
        <div className="mt-4 space-y-5">
          <Choice label="Kualitas grafis" value={s.grafis} onChange={(v) => s.set({ grafis: v })}
            options={[{ v: 'tinggi', t: 'Tinggi' }, { v: 'rendah', t: 'Rendah (HP)' }]} />
          <Choice label="Suara bel" value={s.suaraBel} onChange={(v) => s.set({ suaraBel: v })}
            options={[{ v: true, t: 'Nyala' }, { v: false, t: 'Mati' }]} />
          <Choice label="Kamera awal" value={s.kameraIkuti} onChange={(v) => s.set({ kameraIkuti: v })}
            options={[{ v: true, t: 'Ikuti' }, { v: false, t: 'Bebas' }]} />
        </div>
        <Button className="mt-6 w-full" autoFocus onClick={onClose}>Simpan</Button>
      </div>
    </div>
  )
}
