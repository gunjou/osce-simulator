import { useEffect, useState } from 'react'
import { ArrowRight, Hand, RotateCcw, TimerReset } from 'lucide-react'
import { GameButton, GameDialog, Key, panel } from './gameUi'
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
        <div className={cn(panel, 'absolute top-4 left-1/2 z-20 flex -translate-x-1/2 items-stretch overflow-hidden')}>
          <div className="flex flex-col justify-center bg-brand px-4 py-1.5">
            <span className="text-[10px] font-bold tracking-[0.2em] text-white/70 uppercase">Station</span>
            <span className="text-2xl leading-none font-extrabold">{st.no}<span className="text-sm text-white/60">/{exam.stations.length}</span></span>
          </div>
          <div className="flex flex-col justify-center px-4 py-1.5">
            <span className="text-[10px] font-bold tracking-[0.2em] text-accent uppercase">{phase === 'reading' ? 'Waktu baca' : TEMPLATE[st.template]}</span>
            <span className={cn('font-mono text-3xl leading-none font-bold tabular-nums', left < 60_000 && 'animate-pulse text-red-400')} aria-live="off">{mmss(left)}</span>
          </div>
          {phase === 'active' && (
            <div className="flex items-center pr-2"><GameButton primary onClick={() => examStore.getState().finish(Date.now(), true)}>Selesai</GameButton></div>
          )}
        </div>
      )}

      {phase === 'roam' && idx > 0 && st && (
        <div className={cn(panel, 'pointer-events-none absolute top-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 py-2 pr-4 pl-2')}>
          <span className="rounded-md bg-accent px-2 py-1 text-[10px] font-extrabold tracking-[0.2em] text-ink uppercase">Tujuan</span>
          <span className="text-sm font-bold">Menuju station {st.no} · {TEMPLATE[st.template]}</span>
          <ArrowRight className="size-4 animate-pulse text-accent" aria-hidden />
        </div>
      )}

      {prompt && phase === 'roam' && (touch ? (
        <button type="button" onClick={interact}
          className="absolute right-6 bottom-6 z-30 flex size-20 flex-col items-center justify-center gap-1 rounded-full border-4 border-accent-dark bg-accent text-xs font-extrabold text-ink uppercase shadow-lg active:scale-95 active:bg-accent-hover">
          <Hand className="size-7" aria-hidden />Interaksi
        </button>
      ) : (
        <div className={cn(panel, 'pointer-events-none absolute bottom-24 left-1/2 z-20 flex -translate-x-1/2 animate-bounce items-center gap-3 py-2 pr-4 pl-2 [animation-duration:2s]')}>
          <Key k="E" accent className="h-8 min-w-8 text-sm" /><span className="text-sm font-bold">{prompt}</span>
        </div>
      ))}

      {phase === 'reading' && st && (
        <GameDialog id="brief-title" kicker={`Etiket station ${st.no} · ${TEMPLATE[st.template]}`} title={st.judul}
          actions={<>
            <span className="mr-auto flex items-center gap-1.5 text-xs text-white/60"><TimerReset className="size-4" aria-hidden />Pintu dibuka dalam <span className="font-mono font-bold text-white tabular-nums">{mmss(left)}</span></span>
            <GameButton primary autoFocus hotkey="Enter" onClick={() => examStore.getState().start(Date.now())}>Mulai sekarang</GameButton>
          </>}>
          <dl className="grid gap-3">
            <div className="flex gap-6">
              <div><dt className="text-[10px] font-bold tracking-[0.2em] text-accent uppercase">Waktu</dt><dd className="font-bold text-white">{durasi(exam.stationDetik)}</dd></div>
              <div><dt className="text-[10px] font-bold tracking-[0.2em] text-accent uppercase">Tipe</dt><dd className="font-bold text-white">{TEMPLATE[st.template]}</dd></div>
            </div>
            <div><dt className="text-[10px] font-bold tracking-[0.2em] text-accent uppercase">Tujuan</dt><dd>{st.tujuan}</dd></div>
            <div><dt className="text-[10px] font-bold tracking-[0.2em] text-accent uppercase">Kompetensi</dt><dd><ul className="mt-1 grid gap-1">{st.kompetensi.map((k) => <li key={k} className="flex gap-2"><span className="text-accent">◆</span>{k}</li>)}</ul></dd></div>
            <div className="rounded-lg border-l-4 border-accent bg-white/5 p-3"><dt className="text-[10px] font-bold tracking-[0.2em] text-accent uppercase">Instruksi peserta</dt><dd className="mt-1 text-white">{st.instruksi}</dd></div>
          </dl>
        </GameDialog>
      )}

      {phase === 'finished' && (
        <GameDialog id="done-title" kicker={exam.judul} title="Semua station selesai"
          actions={<GameButton primary autoFocus hotkey="Enter" onClick={() => location.reload()}><RotateCcw className="size-4" aria-hidden />Ulangi</GameButton>}>
          <span className="stamp absolute top-6 right-6 -rotate-8 rounded-md border-4 border-accent px-2.5 py-0.5 text-lg font-extrabold tracking-wider text-accent" aria-hidden>SELESAI</span>
          <p>Skor per station muncul setelah penilaian rubrik dibuat.</p>
          <table className="mt-4 w-full">
            <thead><tr className="text-left text-[10px] tracking-[0.2em] text-accent uppercase"><th className="py-1.5 font-bold">Station</th><th className="font-bold">Waktu</th><th className="font-bold">Status</th></tr></thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.no} className="border-t border-white/10 text-white">
                  <td className="py-2 font-semibold">{r.no} · {exam.stations.find((s) => s.no === r.no)?.judul}</td>
                  <td className="font-mono tabular-nums">{mmss(r.dipakaiMs)}</td>
                  <td className={r.selesaiDini ? 'text-emerald-300' : 'text-red-300'}>{r.selesaiDini ? 'Selesai' : 'Waktu habis'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </GameDialog>
      )}
    </>
  )
}
