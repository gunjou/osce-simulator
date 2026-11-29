import { useEffect, useRef, useState } from 'react'
import { Check, MessageCircle } from 'lucide-react'
import { cn } from '../../../components/ui/cn'
import { categories, dialogStore, useDialog } from '../state/dialog'
import { GameButton, Key, panel } from './gameUi'
import { useArrowNav } from './useArrowNav'

/** Panel konseling: ucapan pasien + menu aksi terbuka per kategori (tanpa urutan/petunjuk). Angka 1–9 memilih, Esc menutup. */
export function DialogPanel({ touch }: { touch: boolean }) {
  const { scenario, open, reply, ended, picked } = useDialog((d) => d)
  const [cat, setCat] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const close = () => dialogStore.getState().close()
  const cats = scenario ? categories(scenario) : []
  const list = scenario?.aksi.filter((a) => a.kategori === cats[cat]) ?? []
  useArrowNav(box, close, open)
  useEffect(() => {
    if (!open || ended || !scenario) return
    const c = categories(scenario)[cat]
    const onKey = (e: KeyboardEvent) => { const a = scenario.aksi.filter((x) => x.kategori === c)[Number(e.key) - 1]; if (a) dialogStore.getState().ask(a.id) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, ended, scenario, cat])
  if (!open || !scenario) return null
  const p = scenario.pasien
  const who = p ? `${p.nama} · ${p.usia} th` : scenario.meja!
  const asked = new Set(picked.map((x) => x.id))
  return (
    <div ref={box} className="pl-safe absolute inset-x-0 bottom-0 z-40 flex justify-center p-4 short:p-2" role="dialog" aria-label={p ? `Percakapan dengan ${p.nama}` : scenario.meja}>
      <div className={cn(panel, 'w-full max-w-3xl overflow-hidden')}>
        {/* ucapan pasien */}
        <div className="relative border-b border-white/10 px-5 pt-5 pb-4 short:pt-3 short:pb-2">
          <span className="absolute -top-px left-5 rounded-b-md bg-brand px-3 py-1 text-[11px] font-extrabold tracking-[0.15em] uppercase">{who}</span>
          <p key={picked.length} aria-live="polite" className="mt-4 flex gap-2 text-base font-semibold motion-safe:animate-[fade-in_0.3s_ease-out] md:text-lg short:mt-3 short:text-sm">
            <MessageCircle className="mt-1 size-4 shrink-0 text-accent" aria-hidden />{p ? `“${reply}”` : reply}
          </p>
        </div>
        {ended ? (
          <div className="flex justify-end p-3 short:p-2"><GameButton primary autoFocus onClick={close}>{p ? 'Akhiri percakapan' : 'Tutup meja kerja'}</GameButton></div>
        ) : (
          <>
            {/* kategori aksi */}
            <div className="flex gap-1 overflow-x-auto border-b border-white/10 px-3 pt-2 short:pt-1" role="tablist">
              {cats.map((c, i) => (
                <button key={c} type="button" role="tab" aria-selected={i === cat} onClick={() => setCat(i)}
                  className={cn('shrink-0 rounded-t-md px-3 py-1.5 text-xs font-bold tracking-wide uppercase outline-none focus:bg-white/10 short:py-1',
                    i === cat ? 'bg-accent/20 text-accent' : 'text-white/60 hover:text-white')}>{c}</button>
              ))}
            </div>
            {/* aksi apoteker: semua bebas dipilih, tanda centang hanya menandai yang sudah dilakukan */}
            <div className="grid max-h-[36vh] gap-1.5 overflow-auto p-3 short:max-h-[40vh] short:gap-1 short:p-2" role="tabpanel">
              {list.map((a, i) => (
                <button key={a.id} type="button" onClick={() => dialogStore.getState().ask(a.id)}
                  className={cn('group flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-left text-sm outline-none transition-colors hover:border-accent focus:border-accent focus:bg-accent/15 short:py-1.5 short:text-xs', asked.has(a.id) && 'text-white/50')}>
                  {!touch && i < 9 && <Key k={String(i + 1)} className="group-focus:border-accent-dark group-focus:bg-accent" />}
                  <span className="flex-1">{a.text}</span>
                  {asked.has(a.id) && <Check className="size-4 shrink-0 text-emerald-300" aria-label="sudah" />}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
