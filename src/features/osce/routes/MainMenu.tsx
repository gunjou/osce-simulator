import { lazy, Suspense, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { ClipboardCheck, History, Play, Settings, ShoppingBag, Shirt } from 'lucide-react'
import { Logo } from '../../../components/ui/Logo'
import { Mascot } from '../../../components/ui/Mascot'
import { cn } from '../../../components/ui/cn'
import { useLoadout } from '../character/loadout'
import { SettingsDialog } from '../ui/SettingsDialog'
import { demoExam } from '../data/demoExam'

// Preview 3D dimuat terpisah (three.js berat); maskot tampil selagi menunggu.
const CharacterPreview = lazy(() => import('../character/CharacterPreview'))

type Item = { label: string; desc: string; icon: ReactNode; onClick?: () => void; soon?: string; primary?: boolean }

export default function MainMenu() {
  const nav = useNavigate()
  const loadout = useLoadout()
  const [settings, setSettings] = useState(false)
  const items: Item[] = [
    { label: 'Mulai Latihan', desc: `${demoExam.judul} · ${demoExam.stations.length} station`, icon: <Play className="size-5" aria-hidden />, onClick: () => nav('/osce/play'), primary: true },
    { label: 'Tryout', desc: 'Urutan tetap, timer wajib, tanpa hint', icon: <ClipboardCheck className="size-5" aria-hidden />, soon: 'Segera' },
    { label: 'Karakter', desc: 'Atur wajah, kulit, hijab, dan celana', icon: <Shirt className="size-5" aria-hidden />, onClick: () => nav('/osce/karakter') },
    { label: 'Riwayat hasil', desc: 'Skor & log aksi tiap percobaan', icon: <History className="size-5" aria-hidden />, soon: 'Segera' },
    { label: 'Toko', desc: 'Item kosmetik premium', icon: <ShoppingBag className="size-5" aria-hidden />, soon: 'Segera' },
    { label: 'Pengaturan', desc: 'Grafis, suara bel, kamera', icon: <Settings className="size-5" aria-hidden />, onClick: () => setSettings(true) },
  ]

  return (
    <div className="tone-brand relative flex h-full overflow-auto">
      <div className="mx-auto grid w-full max-w-5xl items-center gap-6 p-6 md:grid-cols-[1fr_1.1fr] md:p-10">
        <section className="order-2 md:order-1">
          <div className="flex items-center gap-2.5">
            <Logo className="size-9" />
            <span className="text-sm font-semibold text-fg-muted">Syndrome UKAI</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">OSCE <span className="text-highlight">Simulator</span></h1>
          <p className="mt-2 max-w-md text-sm text-fg-muted">Latih alur dan tekanan waktu ujian OSCE apoteker, station demi station.</p>

          <nav aria-label="Menu utama" className="mt-6 grid gap-2">
            {items.map((it) => (
              <button key={it.label} type="button" onClick={it.onClick} disabled={!!it.soon}
                className={cn('group flex items-center gap-3 rounded-lg px-4 py-3 text-left transition-colors disabled:cursor-not-allowed',
                  it.primary ? 'bg-accent text-ink hover:bg-accent-hover' : 'border border-line bg-surface hover:bg-white/15 disabled:hover:bg-surface')}>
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

        <section className="order-1 md:order-2" aria-label="Karakter kamu">
          <div className="tone-light relative mx-auto aspect-square w-full max-w-xs overflow-hidden rounded-xl border border-line bg-surface md:max-w-sm">
            <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between border-b-2 border-dashed border-line bg-bg/90 px-4 py-2.5">
              <span className="text-[11px] font-bold tracking-widest text-highlight uppercase">Kartu peserta</span>
              <button type="button" onClick={() => nav('/osce/karakter')} className="text-xs font-semibold text-brand hover:underline">Ubah</button>
            </div>
            <Suspense fallback={<div className="grid h-full place-items-center p-10"><Mascot className="w-28" /></div>}>
              <CharacterPreview loadout={loadout} rotate />
            </Suspense>
          </div>
        </section>
      </div>
      {settings && <SettingsDialog onClose={() => setSettings(false)} />}
    </div>
  )
}
