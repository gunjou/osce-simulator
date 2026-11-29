import { Fragment, useEffect, useState } from 'react'
import { ArrowRight, Hand, RotateCcw } from 'lucide-react'
import { BriefBoard } from './BriefBoard'
import { GameButton, GameDialog, Key, panel } from './gameUi'
import { cn } from '../../../components/ui/cn'
import { interact } from '../engine/interaction'
import { usePrompt } from '../engine/prompt'
import { examStore, useExam } from '../state/examStore'
import { useDialog } from '../state/dialog'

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
  const talking = useDialog((d) => d.open)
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
          <span className="rounded-md bg-accent px-2 py-1 text-[10px] font-extrabold tracking-[0.2em] text-white text-shadow-xs text-shadow-accent-dark/80 uppercase">Tujuan</span>
          <span className="text-sm font-bold">Menuju station {st.no} · {TEMPLATE[st.template]}</span>
          <ArrowRight className="size-4 animate-pulse text-accent" aria-hidden />
        </div>
      )}

      {prompt && (phase === 'roam' || phase === 'active') && !talking && (touch ? (
        <button type="button" onClick={interact}
          className="right-safe absolute bottom-6 z-30 flex size-20 short:bottom-4 flex-col items-center justify-center gap-1 rounded-full border-4 border-accent-dark bg-accent text-xs font-extrabold text-white text-shadow-xs text-shadow-accent-dark/80 uppercase shadow-lg active:scale-95 active:bg-accent-hover">
          <Hand className="size-7" aria-hidden />Interaksi
        </button>
      ) : (
        <div className={cn(panel, 'pointer-events-none absolute bottom-24 left-1/2 z-20 flex -translate-x-1/2 animate-bounce items-center gap-3 py-2 pr-4 pl-2 [animation-duration:2s]')}>
          <Key k="E" accent className="h-8 min-w-8 text-sm" /><span className="text-sm font-bold">{prompt}</span>
        </div>
      ))}

      {phase === 'reading' && st && (
        <BriefBoard exam={exam} st={st} countdown={mmss(left)} durasi={durasi(exam.stationDetik)} onStart={() => examStore.getState().start(Date.now())} />
      )}

      {phase === 'finished' && (
        <GameDialog id="done-title" kicker={exam.judul} title="Semua station selesai"
          actions={<GameButton primary autoFocus hotkey="Enter" onClick={() => location.reload()}><RotateCcw className="size-4" aria-hidden />Ulangi</GameButton>}>
          <span className="stamp absolute top-6 right-6 -rotate-8 rounded-md border-4 border-accent px-2.5 py-0.5 text-lg font-extrabold tracking-wider text-accent" aria-hidden>SELESAI</span>
          <p>Skor dihitung otomatis dari rubrik (sementara di browser).</p>
          <table className="mt-4 w-full">
            <thead><tr className="text-left text-[10px] tracking-[0.2em] text-accent uppercase"><th className="py-1.5 font-bold">Station</th><th className="font-bold">Waktu</th><th className="font-bold">Status</th><th className="font-bold">Skor</th></tr></thead>
            <tbody>
              {results.map((r) => (
                <Fragment key={r.no}>
                <tr className="border-t border-white/10 text-white">
                  <td className="py-2 font-semibold">{r.no} · {exam.stations.find((s) => s.no === r.no)?.judul}</td>
                  <td className="font-mono tabular-nums">{mmss(r.dipakaiMs)}</td>
                  <td className={r.selesaiDini ? 'text-emerald-300' : 'text-red-300'}>{r.selesaiDini ? 'Selesai' : 'Waktu habis'}</td>
                  <td className="font-mono tabular-nums">{r.nilai ? <span className={r.nilai.lulusKritis ? '' : 'text-red-300'}>{r.nilai.skor} · GR {r.nilai.global}{!r.nilai.lulusKritis && ' · gagal kritis'}</span> : '–'}</td>
                </tr>
                {r.nilai && (
                  <tr className="text-xs text-white/70"><td colSpan={4} className="pb-2">
                    <ul className="grid gap-0.5">{r.nilai.items.map((it) => (
                      <li key={it.aspek} className="flex gap-2"><span className={cn('w-8 font-mono', it.skor === 0 && 'text-red-300')}>{it.skor}/3</span><span>{it.aspek}{it.kritis && ' (kritis)'}</span></li>
                    ))}</ul>
                  </td></tr>
                )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </GameDialog>
      )}
    </>
  )
}
