import { useEffect, useRef } from 'react'
import { MessageCircle } from 'lucide-react'
import { cn } from '../../../components/ui/cn'
import { dialogStore, useDialog } from '../state/dialog'
import { GameButton, Key, panel } from './gameUi'
import { useArrowNav } from './useArrowNav'

/** Panel percakapan dengan pasien (bawah layar, gaya game). Angka 1–9 / panah + Enter memilih, Esc menutup. */
export function DialogPanel({ touch }: { touch: boolean }) {
  const { scenario, node } = useDialog((d) => d)
  const box = useRef<HTMLDivElement>(null)
  const n = node && scenario ? scenario.dialog.nodes[node] : null
  const close = () => dialogStore.getState().close()
  useArrowNav(box, close, !!n)
  useEffect(() => {
    if (!n) return
    const onKey = (e: KeyboardEvent) => { const k = Number(e.key); if (k >= 1 && k <= n.choices.length) dialogStore.getState().choose(k - 1) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [n])
  if (!n || !scenario) return null
  const p = scenario.pasien
  return (
    <div ref={box} className="pl-safe absolute inset-x-0 bottom-0 z-40 flex justify-center p-4 short:p-2" role="dialog" aria-label={`Percakapan dengan ${p.nama}`}>
      <div className={cn(panel, 'w-full max-w-3xl overflow-hidden')}>
        {/* ucapan pasien */}
        <div className="relative border-b border-white/10 px-5 pt-5 pb-4 short:pt-3 short:pb-2">
          <span className="absolute -top-px left-5 rounded-b-md bg-brand px-3 py-1 text-[11px] font-extrabold tracking-[0.15em] uppercase">{p.nama} · {p.usia} th</span>
          <p key={node} className="mt-4 flex gap-2 text-base font-semibold motion-safe:animate-[fade-in_0.3s_ease-out] md:text-lg short:mt-3 short:text-sm">
            <MessageCircle className="mt-1 size-4 shrink-0 text-accent" aria-hidden />“{n.npc}”
          </p>
        </div>
        {/* pilihan apoteker */}
        <div className="grid max-h-[40vh] gap-1.5 overflow-auto p-3 short:max-h-[45vh] short:gap-1 short:p-2">
          {n.choices.map((c, i) => (
            <button key={i} type="button" onClick={() => dialogStore.getState().choose(i)}
              className="group flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-left text-sm outline-none transition-colors hover:border-accent focus:border-accent focus:bg-accent/15 short:py-1.5 short:text-xs">
              {!touch && <Key k={String(i + 1)} className="group-focus:border-accent-dark group-focus:bg-accent" />}
              <span className="flex-1">{c.text}</span>
            </button>
          ))}
          {!n.choices.length && <GameButton primary onClick={close} className="justify-self-end">Akhiri percakapan</GameButton>}
        </div>
      </div>
    </div>
  )
}
