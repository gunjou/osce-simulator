import { useEffect, useState } from 'react'
import { ArrowRight, Hand, RotateCcw, TimerReset } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { cn } from '../../../components/ui/cn'
import { interact } from '../engine/interaction'
import { usePrompt } from '../engine/prompt'
import { examStore, useExam } from '../state/examStore'

const mmss = (ms: number) => {
  const t = Math.max(0, Math.ceil(ms / 1000))
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}
const durasi = (d: number) => (d >= 60 ? `${Math.round(d / 60)} menit` : `${d} detik`)
const TEMPLATE: Record<string, string> = { konseling: 'Konseling', racik: 'Racik', distribusi: 'Distribusi' }

/** HUD ujian: timer, prompt interaksi, panel soal, dan ringkasan akhir. Juga menjalankan tick timer. */
export function Hud({ touch }: { touch: boolean }) {
  const [now, setNow] = useState(() => Date.now())
  const { exam, idx, phase, endsAt, results } = useExam((s) => s)
  const prompt = usePrompt()
  const st = exam.stations[idx]
  const left = endsAt - now

  useEffect(() => {
    const id = setInterval(() => { const t = Date.now(); examStore.getState().tick(t); setNow(t) }, 250)
    return () => clearInterval(id)
  }, [])

  return (
    <>
      {(phase === 'reading' || phase === 'active') && st && (
        <div className="tone-brand absolute top-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-lg py-1.5 pr-1.5 pl-4 text-sm shadow-[0_8px_24px_-12px_rgb(31_26_26/0.5)]">
          <span className="font-bold">Station {st.no}</span>
          <span className="text-fg-subtle">{phase === 'reading' ? 'Waktu baca' : 'Waktu station'}</span>
          <span className={cn('min-w-14 font-mono text-lg font-bold tabular-nums', left < 60_000 && 'text-highlight')} aria-live="off">{mmss(left)}</span>
          {phase === 'active' && (
            <Button size="sm" onClick={() => examStore.getState().finish(Date.now(), true)}>Selesai</Button>
          )}
        </div>
      )}

      {phase === 'roam' && idx > 0 && st && (
        <div className="pointer-events-none absolute top-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-ink shadow-[0_8px_24px_-12px_rgb(31_26_26/0.5)]">
          Lanjut ke station {st.no} · {TEMPLATE[st.template]} <ArrowRight className="size-4" aria-hidden />
        </div>
      )}

      {prompt && phase === 'roam' && (touch ? (
        <button type="button" onClick={interact}
          className="absolute right-6 bottom-6 z-30 flex size-20 flex-col items-center justify-center gap-1 rounded-xl bg-accent text-xs font-bold text-ink shadow-lg active:bg-accent-hover">
          <Hand className="size-7" aria-hidden />Interaksi
        </button>
      ) : (
        <div className="tone-brand-dark pointer-events-none absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5 rounded-lg px-4 py-2 text-sm font-medium">
          <kbd className="rounded-md bg-accent px-2 py-0.5 font-sans text-xs font-bold text-ink">E</kbd>{prompt}
        </div>
      ))}

      {phase === 'reading' && st && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-ink/40 p-4" role="dialog" aria-modal="true" aria-labelledby="brief-title">
          <div className="tone-light max-h-full w-full max-w-lg overflow-auto rounded-xl border border-line bg-bg shadow-[0_24px_48px_-24px_rgb(31_26_26/0.45)]">
            {/* kepala etiket (metafora farmasi landing) */}
            <div className="border-b-2 border-dashed border-line px-6 pt-5 pb-4">
              <p className="text-xs font-bold tracking-widest text-highlight uppercase">Etiket station {st.no} · {TEMPLATE[st.template]}</p>
              <h2 id="brief-title" className="mt-1.5 text-xl font-bold tracking-tight text-fg">{st.judul}</h2>
            </div>
            <dl className="space-y-3 px-6 py-4 text-sm">
              <div><dt className="font-semibold text-fg">Waktu</dt><dd className="text-fg-muted">{durasi(exam.stationDetik)}</dd></div>
              <div><dt className="font-semibold text-fg">Tujuan</dt><dd className="text-fg-muted">{st.tujuan}</dd></div>
              <div><dt className="font-semibold text-fg">Kompetensi</dt><dd className="text-fg-muted"><ul className="list-disc pl-5">{st.kompetensi.map((k) => <li key={k}>{k}</li>)}</ul></dd></div>
              <div className="rounded-lg bg-surface p-3"><dt className="font-semibold text-fg">Instruksi peserta</dt><dd className="mt-0.5 text-fg-muted">{st.instruksi}</dd></div>
            </dl>
            <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-4">
              <span className="flex items-center gap-1.5 text-sm text-fg-subtle"><TimerReset className="size-4" aria-hidden />Pintu dibuka dalam <span className="font-mono font-semibold text-fg tabular-nums">{mmss(left)}</span></span>
              <Button autoFocus onClick={() => examStore.getState().start(Date.now())}>Mulai sekarang</Button>
            </div>
          </div>
        </div>
      )}

      {phase === 'finished' && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-ink/50 p-4" role="dialog" aria-modal="true" aria-labelledby="done-title">
          <div className="tone-light relative w-full max-w-md rounded-xl border border-line bg-bg p-6 shadow-[0_24px_48px_-24px_rgb(31_26_26/0.45)]">
            <span className="stamp absolute top-5 right-5 -rotate-8 rounded-md border-4 border-brand px-2.5 py-0.5 text-lg font-extrabold tracking-wider text-brand" aria-hidden>SELESAI</span>
            <p className="text-xs font-bold tracking-widest text-highlight uppercase">{exam.judul}</p>
            <h2 id="done-title" className="mt-1 text-xl font-bold tracking-tight text-fg">Semua station selesai</h2>
            <p className="mt-1 text-sm text-fg-muted">Skor per station muncul setelah penilaian rubrik dibuat.</p>
            <table className="mt-4 w-full text-sm">
              <thead><tr className="text-left text-xs text-fg-subtle uppercase"><th className="py-1.5 font-semibold">Station</th><th className="font-semibold">Waktu</th><th className="font-semibold">Status</th></tr></thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.no} className="border-t border-line text-fg">
                    <td className="py-2">{r.no} · {exam.stations.find((s) => s.no === r.no)?.judul}</td>
                    <td className="font-mono tabular-nums">{mmss(r.dipakaiMs)}</td>
                    <td className="text-fg-muted">{r.selesaiDini ? 'Selesai' : 'Waktu habis'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Button autoFocus className="mt-5" onClick={() => location.reload()}><RotateCcw className="size-4" aria-hidden />Ulangi</Button>
          </div>
        </div>
      )}
    </>
  )
}
