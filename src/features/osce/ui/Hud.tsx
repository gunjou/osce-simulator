import { useEffect, useState } from 'react'
import { ArrowRight, Hand } from 'lucide-react'
import { BriefBoard } from './BriefBoard'
import { ReportSheet } from './ReportSheet'
import { GameButton, Key, panel } from './gameUi'
import { tapProps } from './tap'
import { cn } from '../../../components/ui/cn'
import { interact } from '../engine/interaction'
import { usePrompt } from '../engine/prompt'
import { examStore, useExam } from '../state/examStore'
import { KIND } from './templateStyle'
import { useDialog } from '../state/dialog'

const mmss = (ms: number) => {
  const t = Math.max(0, Math.ceil(ms / 1000))
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}
const durasi = (d: number) => (d >= 60 ? `${Math.round(d / 60)} menit` : `${d} detik`)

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
            <span className="text-[10px] font-bold tracking-[0.2em] text-accent uppercase">{phase === 'reading' ? 'Waktu baca' : KIND[st.template].nama}</span>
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
          <span className="text-sm font-bold">Menuju station {st.no} · {KIND[st.template].nama}</span>
          <ArrowRight className="size-4 animate-pulse text-accent" aria-hidden />
          {/* jeda pindah station: habis = soal station berikutnya dibuka otomatis */}
          <span className={cn('font-mono text-xl leading-none font-bold tabular-nums', left < 10_000 && 'animate-pulse text-red-400')} aria-live="off">{mmss(left)}</span>
        </div>
      )}

      {prompt && (phase === 'roam' || phase === 'active') && !talking && (touch ? (
        // di kiri-atas tombol Lompat (jangkauan jempol kanan, tidak tenggelam di pojok) + label aksi di atasnya
        <button type="button" {...tapProps(interact)} aria-label={prompt}
          className="absolute right-[calc(max(1rem,env(safe-area-inset-right))+8rem)] bottom-10 z-30 flex size-20 short:bottom-6 flex-col items-center justify-center gap-1 rounded-full border-4 border-accent-dark bg-accent text-xs font-extrabold text-white text-shadow-xs text-shadow-accent-dark/80 uppercase shadow-lg active:scale-95 active:bg-accent-hover">
          <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 max-w-48 -translate-x-1/2 truncate whitespace-nowrap rounded-md bg-ink/80 px-2 py-1 text-[11px] normal-case text-shadow-none">{prompt}</span>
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

      {phase === 'finished' && <ReportSheet exam={exam} results={results} onRetry={() => location.reload()} />}
    </>
  )
}
