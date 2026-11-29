import { Check } from 'lucide-react'
import { Group, SidePanel } from './SidePanel'
import { Button } from '../../../components/ui/Button'
import { cn } from '../../../components/ui/cn'
import { useSettings } from '../state/settings'

function Choice<T extends string | boolean>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; t: string; d: string }[]; onChange: (v: T) => void }) {
  return (
    <Group title={label}>
      <div className="grid w-full grid-cols-2 gap-2">
        {options.map((o) => (
          <button key={String(o.v)} type="button" aria-pressed={value === o.v} onClick={() => onChange(o.v)}
            className={cn('rounded-lg border-2 px-3 py-2 text-left outline-none transition-colors focus:ring-2 focus:ring-brand focus:ring-offset-2', value === o.v ? 'border-brand bg-brand-50' : 'border-line hover:bg-surface')}>
            <span className={cn('block text-sm font-bold', value === o.v ? 'text-brand' : 'text-fg')}>{o.t}</span>
            <span className="block text-[11px] text-fg-subtle">{o.d}</span>
          </button>
        ))}
      </div>
    </Group>
  )
}

/** Pengaturan permainan (tersimpan lokal) — panel samping, seragam dengan menu Karakter. */
export function SettingsPanel({ onClose }: { onClose: () => void }) {
  const s = useSettings()
  return (
    <SidePanel title="Pengaturan" accent="game" onBack={onClose}
      footer={<Button className="w-full" onClick={onClose}><Check className="size-4" aria-hidden />Simpan</Button>}>
      <Choice label="Kualitas grafis" value={s.grafis} onChange={(v) => s.set({ grafis: v })}
        options={[{ v: 'tinggi', t: 'Tinggi', d: 'Bayangan & resolusi penuh' }, { v: 'rendah', t: 'Rendah', d: 'Lebih lancar di HP' }]} />
      <Choice label="Suara bel" value={s.suaraBel} onChange={(v) => s.set({ suaraBel: v })}
        options={[{ v: true, t: 'Nyala', d: 'Bel mulai & selesai' }, { v: false, t: 'Mati', d: 'Tanpa suara' }]} />
      <Choice label="Kamera awal" value={s.kameraIkuti} onChange={(v) => s.set({ kameraIkuti: v })}
        options={[{ v: true, t: 'Ikuti', d: 'Berputar di belakang' }, { v: false, t: 'Bebas', d: 'Diatur sendiri' }]} />
    </SidePanel>
  )
}
