import { useRef, type ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { useArrowNav } from './useArrowNav'

/** Kelompok pilihan berjudul di dalam SidePanel. */
export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-4 first:border-0 first:pt-0 short:pt-3">
      <legend className="float-left mb-2 w-full text-xs font-bold tracking-widest text-highlight uppercase">{title}</legend>
      <div className="clear-both flex flex-wrap gap-2">{children}</div>
    </fieldset>
  )
}

/**
 * Panel samping kiri untuk menu Karakter & Pengaturan (scene 3D tetap terlihat di kanan).
 * Kepala & kaki tetap di tempat, isi yang bergulir — tombol Simpan selalu terjangkau di HP landscape.
 * Panah = pindah pilihan, Esc = kembali.
 */
export function SidePanel({ title, accent, onBack, footer, children }: { title: string; accent: string; onBack: () => void; footer: ReactNode; children: ReactNode }) {
  const panel = useRef<HTMLElement>(null)
  useArrowNav(panel, onBack)
  return (
    <div className="absolute inset-y-0 left-0 z-40 flex">
      <section ref={panel} aria-label={`${title} ${accent}`}
        className="tone-light flex w-80 shrink-0 flex-col bg-bg/95 shadow-[8px_0_32px_-12px_rgb(0_0_0/0.5)] backdrop-blur-sm md:w-96 short:w-[min(22rem,52vw)]">
        <header className="pl-safe flex shrink-0 items-center gap-2 border-b border-line px-5 py-4 md:px-6 short:py-2">
          <Button variant="secondary" size="sm" onClick={onBack} aria-label="Kembali ke menu"><ArrowLeft className="size-4" aria-hidden /></Button>
          <h1 className="text-lg font-bold tracking-tight text-fg">{title} <span className="text-brand">{accent}</span></h1>
        </header>
        <div className="pl-safe min-h-0 flex-1 space-y-4 overflow-auto px-5 py-4 md:px-6 short:space-y-3 short:py-3">{children}</div>
        <footer className="pl-safe shrink-0 border-t border-line px-5 py-3 md:px-6 short:py-2">{footer}</footer>
      </section>
    </div>
  )
}
