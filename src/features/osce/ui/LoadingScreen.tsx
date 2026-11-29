import { useEffect, useState } from 'react'
import { Logo } from '../../../components/ui/Logo'
import { Mascot } from '../../../components/ui/Mascot'
import { cn } from '../../../components/ui/cn'

const TIPS = [
  'Baca instruksi station dengan teliti selama waktu baca.',
  'Gali informasi pasien sebelum memilih obat.',
  'Perhatikan timer: bel berbunyi saat waktu station habis.',
  'Tekan "Selesai" bila tugas station sudah tuntas.',
]
const TIP_MS = 4000
const MIN_MS = 4500 // tampil minimal ~1 tips terbaca, walau aset sudah siap lebih cepat

// Dua tahap loading = dua instance komponen; waktu mulai & tips disimpan di modul agar tidak reset di antaranya.
const session = { startedAt: 0, tip: 0 }

/**
 * Layar loading bermaskot. Dipakai dua tahap: saat chunk 3D diunduh (`progress` kosong = tak tentu)
 * dan saat aset dimuat (`progress` 0..100). `done` memudarkan lalu menyembunyikan layar, tapi tidak
 * sebelum MIN_MS sejak loading pertama tampil.
 * Sengaja tanpa import three.js agar ikut bundle utama.
 */
export function LoadingScreen({ progress, done = false }: { progress?: number; done?: boolean }) {
  const [tip, setTip] = useState(() => session.tip)
  const [minPassed, setMinPassed] = useState(false)
  const [gone, setGone] = useState(false)
  const finished = done && minPassed

  useEffect(() => {
    if (!session.startedAt) session.startedAt = performance.now()
    const wait = setTimeout(() => setMinPassed(true), Math.max(0, MIN_MS - (performance.now() - session.startedAt)))
    const id = setInterval(() => setTip(() => (session.tip = (session.tip + 1) % TIPS.length)), TIP_MS)
    return () => { clearTimeout(wait); clearInterval(id) }
  }, [])
  useEffect(() => {
    if (!finished) return
    const id = setTimeout(() => { setGone(true); session.startedAt = 0 }, 600) // setelah transisi pudar; sesi berikutnya mulai dari awal
    return () => clearTimeout(id)
  }, [finished])
  if (gone) return null

  const pct = progress === undefined ? null : Math.round(progress)
  return (
    <div role="status" aria-live="polite" aria-busy={!finished}
      className={cn('tone-brand absolute inset-0 z-50 flex flex-col items-center justify-center gap-5 p-6 text-center transition-opacity duration-500', finished && 'pointer-events-none opacity-0')}>
      <div className="flex items-center gap-2">
        <Logo className="size-7" title={null} />
        <span className="text-sm font-bold">OSCE <span className="text-highlight">Simulator</span></span>
      </div>
      <Mascot className="w-36 sm:w-44" />
      <div className="w-full max-w-xs">
        <p className="text-base font-bold">{pct === null ? 'Menyiapkan simulator…' : done ? 'Ruang ujian siap' : 'Memuat ruang ujian…'}</p>
        <div className="mt-3 h-2 overflow-hidden rounded-md bg-surface" aria-hidden>
          {pct === null
            ? <div className="loading-bar h-full w-2/5 rounded-md bg-accent" />
            : <div className="h-full rounded-md bg-accent transition-[width] duration-300" style={{ width: `${pct}%` }} />}
        </div>
        <p className="mt-1.5 text-xs text-fg-subtle tabular-nums">{pct === null ? 'Mengunduh mesin 3D' : `${pct}%`}</p>
      </div>
      <p key={tip} className="max-w-sm text-sm text-fg-muted motion-safe:animate-[fade-in_0.4s_ease-out]"><span className="font-semibold text-highlight">Tips: </span>{TIPS[tip]}</p>
    </div>
  )
}
