import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { Activity, Bell, Eye, Check, ChevronLeft, ChevronRight, Monitor, MousePointer2, Video, Volume2 } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { cn } from '../../../components/ui/cn'
import { useSettings } from '../state/settings'
import { SidePanel } from './SidePanel'

type Opt<T> = { v: T; t: string; d: string }
const ARROW = 'grid size-7 shrink-0 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-brand hover:text-white group-focus:text-brand'

/**
 * Baris pengaturan ala game: label kiri, pemilih ◀ NILAI ▶ kanan, bar posisi, keterangan nilai.
 * Satu tombol per baris: ←/→ (atau klik panah) mengganti nilai, ↑/↓ pindah baris (useArrowNav).
 */
function Row<T extends string | boolean>({ icon, label, value, options, onChange, first }: { icon: ReactNode; label: string; value: T; options: Opt<T>[]; onChange: (v: T) => void; first?: boolean }) {
  const i = Math.max(0, options.findIndex((o) => o.v === value))
  const step = (d: number) => onChange(options[(i + d + options.length) % options.length].v)
  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    if (!d) return
    e.preventDefault(); e.stopPropagation() // jangan sampai ke useArrowNav (pindah fokus)
    step(d)
  }
  return (
    <button type="button" data-autofocus={first || undefined} onClick={() => step(1)} onKeyDown={onKey} aria-label={`${label}: ${options[i].t}`}
      className="group relative w-full overflow-hidden rounded-lg border-2 border-line bg-white px-3 py-2.5 text-left outline-none transition-colors hover:border-brand/40 focus:border-brand short:py-1.5">
      <span className="absolute inset-y-0 left-0 w-1 bg-brand opacity-0 transition-opacity group-focus:opacity-100" aria-hidden />
      <span className="flex items-center gap-2">
        <span className="text-fg-subtle group-focus:text-brand">{icon}</span>
        <span className="flex-1 text-xs font-extrabold tracking-wider text-fg uppercase">{label}</span>
        <span className="flex items-center gap-1">
          <span role="presentation" className={ARROW} onClick={(e) => { e.stopPropagation(); step(-1) }}><ChevronLeft className="size-4" aria-hidden /></span>
          <span key={String(value)} className="min-w-16 text-center text-sm font-extrabold text-brand motion-safe:animate-[fade-in_0.2s_ease-out]">{options[i].t}</span>
          <span role="presentation" className={ARROW} onClick={(e) => { e.stopPropagation(); step(1) }}><ChevronRight className="size-4" aria-hidden /></span>
        </span>
      </span>
      <span className="mt-1.5 flex items-center justify-between gap-3 pl-6">
        <span className="text-[11px] text-fg-subtle">{options[i].d}</span>
        <span className="flex gap-1" aria-hidden>
          {options.map((o, j) => <span key={String(o.v)} className={cn('h-1 w-5 rounded-full transition-colors', j === i ? 'bg-brand' : 'bg-line')} />)}
        </span>
      </span>
    </button>
  )
}

/** Baris slider: ←/→ (atau ‹ ›) menggeser per langkah, klik/geser di bar = langsung ke posisi itu. */
function SliderRow({ icon, label, value, min, max, step, fmt, hint, onChange }: { icon: ReactNode; label: string; value: number; min: number; max: number; step: number; fmt: (v: number) => string; hint: string; onChange: (v: number) => void }) {
  const set = (v: number) => onChange(Number((Math.round(Math.min(max, Math.max(min, v)) / step) * step).toFixed(2))) // toFixed: buang galat float (0.30000000004)
  const pct = ((value - min) / (max - min)) * 100
  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    if (!d) return
    e.preventDefault(); e.stopPropagation()
    set(value + d * step)
  }
  const fromPointer = (e: PointerEvent<HTMLSpanElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    set(min + ((e.clientX - r.left) / r.width) * (max - min))
  }
  return (
    <button type="button" role="slider" aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={fmt(value)} onKeyDown={onKey}
      className="group relative w-full overflow-hidden rounded-lg border-2 border-line bg-white px-3 py-2.5 text-left outline-none transition-colors hover:border-brand/40 focus:border-brand short:py-1.5">
      <span className="absolute inset-y-0 left-0 w-1 bg-brand opacity-0 transition-opacity group-focus:opacity-100" aria-hidden />
      <span className="flex items-center gap-2">
        <span className="text-fg-subtle group-focus:text-brand">{icon}</span>
        <span className="flex-1 text-xs font-extrabold tracking-wider text-fg uppercase">{label}</span>
        <span className="min-w-12 text-right font-mono text-sm font-extrabold text-brand tabular-nums">{fmt(value)}</span>
      </span>
      <span className="mt-2 flex items-center gap-2 pl-6">
        <span role="presentation" className={ARROW} onClick={() => set(value - step)}><ChevronLeft className="size-4" aria-hidden /></span>
        <span className="relative h-5 flex-1 cursor-pointer touch-none" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); fromPointer(e) }} onPointerMove={(e) => { if (e.buttons) fromPointer(e) }}>
          <span className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-line" />
          <span className="absolute top-1/2 left-0 h-1.5 -translate-y-1/2 rounded-full bg-brand" style={{ width: `${pct}%` }} />
          <span className="absolute top-1/2 size-4 -translate-1/2 rounded-full border-2 border-white bg-brand shadow" style={{ left: `${pct}%` }} />
        </span>
        <span role="presentation" className={ARROW} onClick={() => set(value + step)}><ChevronRight className="size-4" aria-hidden /></span>
      </span>
      <span className="mt-0.5 block pl-6 text-[11px] text-fg-subtle">{hint}</span>
    </button>
  )
}

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h2 className="mb-2 flex items-center gap-2 text-[10px] font-extrabold tracking-[0.25em] text-highlight uppercase">{title}<span className="h-px flex-1 bg-line" /></h2>
    <div className="space-y-2">{children}</div>
  </section>
)

/** Pengaturan permainan (tersimpan lokal) — panel samping, seragam dengan menu Karakter. */
export function SettingsPanel({ onClose }: { onClose: () => void }) {
  const s = useSettings()
  return (
    <SidePanel title="Pengaturan" accent="game" onBack={onClose}
      footer={<>
        <Button className="w-full" onClick={onClose}><Check className="size-4" aria-hidden />Simpan</Button>
        <p className="mt-1.5 text-center text-[11px] text-fg-subtle short:hidden">↑↓ pilih · ←→ ubah · Esc kembali</p>
      </>}>
      <Section title="Tampilan">
        <Row icon={<Monitor className="size-4" aria-hidden />} first label="Kualitas grafis" value={s.grafis} onChange={(v) => s.set({ grafis: v })}
          options={[{ v: 'rendah', t: 'Rendah', d: 'Lebih lancar di HP' }, { v: 'tinggi', t: 'Tinggi', d: 'Bayangan & resolusi penuh' }]} />
        <Row icon={<Activity className="size-4" aria-hidden />} label="Tampilkan FPS" value={s.tampilFps} onChange={(v) => s.set({ tampilFps: v })}
          options={[{ v: false, t: 'Mati', d: 'Penghitung frame disembunyikan' }, { v: true, t: 'Nyala', d: 'Penghitung frame di bawah layar' }]} />
      </Section>
      <Section title="Audio">
        <Row icon={<Bell className="size-4" aria-hidden />} label="Suara bel" value={s.suaraBel} onChange={(v) => s.set({ suaraBel: v })}
          options={[{ v: false, t: 'Mati', d: 'Tanpa suara' }, { v: true, t: 'Nyala', d: 'Bel mulai & selesai station' }]} />
        <SliderRow icon={<Volume2 className="size-4" aria-hidden />} label="Volume" value={s.volume} min={0} max={100} step={10} fmt={(v) => `${v}%`}
          hint={s.volume ? 'Kekerasan suara bel' : 'Senyap'} onChange={(v) => s.set({ volume: v })} />
      </Section>
      <Section title="Kamera">
        <Row icon={<Video className="size-4" aria-hidden />} label="Mode kamera" value={s.kameraIkuti} onChange={(v) => s.set({ kameraIkuti: v })}
          options={[{ v: true, t: 'Ikuti', d: 'Kamera berputar ke belakang karakter' }, { v: false, t: 'Bebas', d: 'Kamera diatur sendiri' }]} />
        <Row icon={<Eye className="size-4" aria-hidden />} label="Sudut pandang" value={s.fpv} onChange={(v) => s.set({ fpv: v })}
          options={[{ v: false, t: 'TPV', d: 'Orang ketiga, karakter terlihat' }, { v: true, t: 'FPV', d: 'Orang pertama, dari mata karakter' }]} />
        <SliderRow icon={<MousePointer2 className="size-4" aria-hidden />} label="Sensitivitas" value={s.sensitivitas} min={0.5} max={2} step={0.1} fmt={(v) => `${v.toFixed(1)}×`}
          hint="Kecepatan putar kamera (geser, WASD, layar sentuh)" onChange={(v) => s.set({ sensitivitas: v })} />
      </Section>
    </SidePanel>
  )
}
