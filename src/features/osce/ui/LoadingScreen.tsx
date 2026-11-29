import { useEffect, useState } from 'react'
import { GameLogo } from './GameLogo'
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
  const status = pct === null ? 'Menyiapkan simulator' : done ? 'Ruang ujian siap' : 'Memuat ruang ujian'
  return (
    <div role="status" aria-live="polite" aria-busy={!finished}
      className={cn('absolute inset-0 z-50 flex flex-col overflow-hidden bg-[radial-gradient(circle_at_50%_38%,var(--color-brand)_0%,var(--color-brand-dark)_55%,var(--color-ink)_100%)] text-white transition-opacity duration-500', finished && 'pointer-events-none opacity-0')}>
      {/* logo game di tengah, berpendar pelan */}
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6">
        <GameLogo className="w-72 drop-shadow-[0_0_30px_rgb(234_179_8/0.35)] motion-safe:animate-pulse motion-safe:[animation-duration:3s] md:w-[28rem] short:w-56" />
        <p className="text-[11px] font-bold tracking-[0.35em] text-white/50 uppercase">by Syndrome UKAI</p>
      </div>

      {/* maskot mengintip dari kanan bawah */}
      <Mascot className="pointer-events-none absolute right-[max(1.5rem,env(safe-area-inset-right))] bottom-24 w-28 drop-shadow-xl md:w-36 short:bottom-20 short:w-20" />

      {/* panel bawah: tips + progres, seperti layar loading game */}
      <div className="pl-safe relative bg-linear-to-t from-ink/90 to-transparent px-6 pt-10 pb-6 short:pt-6 short:pb-4">
        <p key={tip} className="max-w-2xl pr-32 text-sm text-white/80 motion-safe:animate-[fade-in_0.4s_ease-out] md:pr-44">
          <span className="mr-2 rounded-sm bg-accent px-1.5 py-0.5 text-[10px] font-extrabold tracking-[0.2em] text-ink uppercase">Tips</span>{TIPS[tip]}
        </p>
        <div className="mt-4 flex items-end justify-between gap-4">
          <p className="text-xs font-extrabold tracking-[0.25em] uppercase">{status}<span className="loading-dots" aria-hidden /></p>
          <p className="font-mono text-2xl leading-none font-bold text-accent tabular-nums">{pct === null ? '' : `${pct}%`}</p>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/10" aria-hidden>
          {pct === null
            ? <div className="loading-bar h-full w-2/5 rounded-full bg-accent" />
            : <div className="h-full rounded-full bg-linear-to-r from-accent-dark via-accent to-accent-hover shadow-[0_0_12px_rgb(234_179_8/0.6)] transition-[width] duration-300" style={{ width: `${pct}%` }} />}
        </div>
      </div>
    </div>
  )
}
