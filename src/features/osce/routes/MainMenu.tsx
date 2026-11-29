import { useRef, useState, type ReactNode } from 'react'
import { useArrowNav } from '../ui/useArrowNav'
import { ClipboardCheck, History, Play, Settings, ShoppingBag, Shirt } from 'lucide-react'
import { GameLogo } from '../ui/GameLogo'
import { cn } from '../../../components/ui/cn'
import { SettingsDialog } from '../ui/SettingsDialog'
import { demoExam } from '../data/demoExam'

type Item = { label: string; desc: string; icon: ReactNode; onClick?: () => void; soon?: string; primary?: boolean }

/** Main menu di atas scene game; karakter pemain berdiri di kanan sebagai pratinjau. */
export function MainMenu({ onStart, onCharacter }: { onStart: () => void; onCharacter: () => void }) {
  const [settings, setSettings] = useState(false)
  const nav = useRef<HTMLElement>(null)
  useArrowNav(nav, undefined, !settings) // ↑/↓ + Enter, hover = fokus
  const items: Item[] = [
    { label: 'Mulai Latihan', desc: `${demoExam.judul} · ${demoExam.stations.length} station`, icon: <Play className="size-5" aria-hidden />, onClick: onStart, primary: true },
    { label: 'Tryout', desc: 'Urutan tetap, timer wajib, tanpa hint', icon: <ClipboardCheck className="size-5" aria-hidden />, soon: 'Segera' },
    { label: 'Karakter', desc: '18 karakter · wajah & pakaian bebas dipadu', icon: <Shirt className="size-5" aria-hidden />, onClick: onCharacter },
    { label: 'Riwayat hasil', desc: 'Skor & log aksi tiap percobaan', icon: <History className="size-5" aria-hidden />, soon: 'Segera' },
    { label: 'Toko', desc: 'Item kosmetik premium', icon: <ShoppingBag className="size-5" aria-hidden />, soon: 'Segera' },
    { label: 'Pengaturan', desc: 'Grafis, suara bel, kamera', icon: <Settings className="size-5" aria-hidden />, onClick: () => setSettings(true) },
  ]

  return (
    <div className="tone-brand absolute inset-0 z-40 flex flex-col overflow-auto bg-transparent! bg-linear-to-r from-ink/90 via-brand-dark/60 to-transparent p-6 pl-safe md:p-10 md:pl-safe short:py-3">
      <GameLogo className="w-64 shrink-0 drop-shadow-lg md:w-96 short:w-40" />
      <p className="mt-1 ml-1 text-xs font-semibold tracking-[0.3em] text-fg-muted uppercase short:hidden">by Syndrome UKAI</p>

      <nav ref={nav} aria-label="Menu utama" className="mt-6 flex max-w-sm flex-col md:mt-10 short:mt-2">
        {items.map((it) => (
          <button key={it.label} type="button" onClick={it.onClick} disabled={!!it.soon}
            className="group relative flex items-center gap-3 py-2 pr-4 pl-8 short:py-0.5 text-left outline-none disabled:cursor-not-allowed">
            {/* pita sorotan + penanda ▶ muncul pada item yang difokus */}
            <span aria-hidden className="absolute inset-y-0 left-0 w-full origin-left scale-x-0 -skew-x-12 bg-linear-to-r from-accent/30 to-transparent transition-transform group-focus:scale-x-100" />
            <span aria-hidden className="absolute left-1 text-accent opacity-0 transition-opacity group-focus:animate-pulse group-focus:opacity-100">▶</span>
            <span className={cn('relative grid size-8 place-items-center text-fg-muted transition-colors short:size-6 group-focus:text-accent', it.soon && 'opacity-50')}>{it.icon}</span>
            <span className="relative min-w-0 flex-1">
              <span className={cn('block text-xl font-extrabold tracking-wide uppercase transition-[color,transform] group-focus:translate-x-1 group-focus:text-accent md:text-2xl short:text-base', it.soon && 'opacity-50', it.primary && 'text-white')}>{it.label}</span>
              <span className="block h-0 overflow-hidden text-xs text-fg-muted transition-all group-focus:h-4 short:hidden">{it.desc}</span>
            </span>
            {it.soon && <span className="relative rounded-sm bg-white/10 px-1.5 py-0.5 text-[10px] font-bold tracking-widest text-fg-subtle uppercase">{it.soon}</span>}
          </button>
        ))}
      </nav>

      <footer className="mt-auto flex pointer-coarse:hidden short:pt-2 flex-wrap items-center gap-x-4 gap-y-1 pt-6 text-xs text-fg-muted">
        {[['↑ ↓', 'Pilih'], ['Enter', 'OK'], ['Esc', 'Kembali']].map(([k, v]) => (
          <span key={k} className="flex items-center gap-1.5"><kbd className="rounded border border-white/30 bg-white/10 px-1.5 py-0.5 font-sans font-bold text-white">{k}</kbd>{v}</span>
        ))}
        <span className="ml-auto opacity-70">Prototipe F0 · © Syndrome UKAI</span>
      </footer>
      {settings && <SettingsDialog onClose={() => setSettings(false)} />}
    </div>
  )
}
