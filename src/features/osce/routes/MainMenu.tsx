import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ClipboardCheck, History, Play, Settings, ShoppingBag, Shirt } from 'lucide-react'
import { Logo } from '../../../components/ui/Logo'
import { cn } from '../../../components/ui/cn'
import { SettingsDialog } from '../ui/SettingsDialog'
import { demoExam } from '../data/demoExam'

type Item = { label: string; desc: string; icon: ReactNode; onClick?: () => void; soon?: string; primary?: boolean }

/** Main menu di atas scene game; karakter pemain berdiri di kanan sebagai pratinjau. */
export function MainMenu({ onStart, onCharacter }: { onStart: () => void; onCharacter: () => void }) {
  const [settings, setSettings] = useState(false)
  const nav = useRef<HTMLElement>(null)
  // navigasi ala game: ↑/↓ pindah fokus (melingkar, lewati yang "Segera"), Enter/Spasi memilih (bawaan tombol)
  useEffect(() => {
    if (settings) return
    const btns = () => [...nav.current!.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')]
    if (!nav.current!.contains(document.activeElement)) btns()[0]?.focus()
    const onKey = (e: KeyboardEvent) => {
      const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
      if (!d) return
      e.preventDefault()
      const b = btns(), i = b.indexOf(document.activeElement as HTMLButtonElement)
      b[i < 0 ? 0 : (i + d + b.length) % b.length].focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [settings])
  const items: Item[] = [
    { label: 'Mulai Latihan', desc: `${demoExam.judul} · ${demoExam.stations.length} station`, icon: <Play className="size-5" aria-hidden />, onClick: onStart, primary: true },
    { label: 'Tryout', desc: 'Urutan tetap, timer wajib, tanpa hint', icon: <ClipboardCheck className="size-5" aria-hidden />, soon: 'Segera' },
    { label: 'Karakter', desc: 'Atur wajah, kulit, hijab, dan celana', icon: <Shirt className="size-5" aria-hidden />, onClick: onCharacter },
    { label: 'Riwayat hasil', desc: 'Skor & log aksi tiap percobaan', icon: <History className="size-5" aria-hidden />, soon: 'Segera' },
    { label: 'Toko', desc: 'Item kosmetik premium', icon: <ShoppingBag className="size-5" aria-hidden />, soon: 'Segera' },
    { label: 'Pengaturan', desc: 'Grafis, suara bel, kamera', icon: <Settings className="size-5" aria-hidden />, onClick: () => setSettings(true) },
  ]

  return (
    <div className="absolute inset-0 z-40 flex overflow-auto bg-linear-to-r from-brand-dark/95 via-brand-dark/70 to-transparent">
      <div className="tone-brand w-full max-w-md bg-transparent p-6 md:p-10">
        <section>
          <div className="flex items-center gap-3">
            <Logo className="size-12" />
            <div className="leading-tight">
              <span className="block text-lg font-bold">Syndrome <span className="text-highlight">UKAI</span></span>
              <span className="block text-xs text-fg-muted">Bimbel UKAI Apoteker</span>
            </div>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">OSCE <span className="text-highlight">Simulator</span></h1>
          <p className="mt-2 max-w-md text-sm text-fg-muted">Latih alur dan tekanan waktu ujian OSCE apoteker, station demi station.</p>

          <nav ref={nav} aria-label="Menu utama" className="mt-6 grid gap-2">
            {items.map((it) => (
              <button key={it.label} type="button" onClick={it.onClick} disabled={!!it.soon}
                onMouseEnter={(e) => e.currentTarget.focus()}
                className={cn('group flex items-center gap-3 rounded-lg px-4 py-3 text-left transition-[transform,background-color] outline-none focus:translate-x-2 focus:ring-2 focus:ring-white disabled:cursor-not-allowed',
                  it.primary ? 'bg-accent text-ink focus:bg-accent-hover' : 'border border-line bg-surface focus:bg-white/15')}>
                <span className={cn('grid size-9 shrink-0 place-items-center rounded-md', it.primary ? 'bg-ink/10' : 'bg-white/10 text-highlight')}>{it.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className={cn('block font-bold', it.soon && 'opacity-70')}>{it.label}</span>
                  <span className={cn('block truncate text-xs', it.primary ? 'text-ink/70' : 'text-fg-subtle')}>{it.desc}</span>
                </span>
                {it.soon && <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-fg-subtle">{it.soon}</span>}
              </button>
            ))}
          </nav>
        </section>

      </div>
      {settings && <SettingsDialog onClose={() => setSettings(false)} />}
    </div>
  )
}
