import { useEffect, useRef } from 'react'
import { cn } from '../../../components/ui/cn'
import { panel } from './gameUi'

/** Penghitung FPS (pengaturan "Tampilkan FPS"). Hitung frame rAF per 0,5 s, tulis langsung ke DOM tanpa render ulang. */
export function FpsMeter() {
  const el = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    let raf = 0, frames = 0, t0 = performance.now()
    const loop = (t: number) => {
      frames++
      if (t - t0 >= 500) {
        const fps = Math.round((frames * 1000) / (t - t0))
        if (el.current) { el.current.textContent = String(fps); el.current.dataset.low = String(fps < 30) } // target ≥30 fps
        frames = 0; t0 = t
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <div className={cn(panel, 'pointer-events-none absolute bottom-4 left-1/2 z-30 -translate-x-1/2 px-2.5 py-1 font-mono text-xs font-bold short:bottom-2')}>
      <span ref={el} className="text-emerald-300 data-[low=true]:text-red-400">--</span> FPS
    </div>
  )
}
