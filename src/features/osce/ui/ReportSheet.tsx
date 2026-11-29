import { useEffect, useRef, useState } from 'react'
import { useFitScale } from './useFitScale'
import { RotateCcw } from 'lucide-react'
import { Logo } from '../../../components/ui/Logo'
import { cn } from '../../../components/ui/cn'
import type { Exam } from '../data/demoExam'
import type { StationResult } from '../state/examStore'
import { KIND, label } from './templateStyle'
import { GameButton } from './gameUi'

const mmss = (ms: number) => { const s = Math.round(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` }
const GR = ['', 'Kurang', 'Cukup', 'Baik', 'Sangat baik']

/** Lembar hasil akhir bergaya dokumen game (papan + kertas, kop Syndrome UKAI). Bukan hasil UKAI resmi. */
export function ReportSheet({ exam, results, onRetry }: { exam: Exam; results: StationResult[]; onRetry: () => void }) {
  const scored = results.filter((r) => r.nilai)
  const total = scored.length ? Math.round(scored.reduce((s, r) => s + r.nilai!.skor, 0) / scored.length) : null
  const good = total !== null && total >= 65 && scored.every((r) => r.nilai!.lulusKritis)
  const board = useRef<HTMLDivElement>(null)
  useFitScale(board)
  // tombol Ulangi ber-autoFocus menggulir ke bawah; dokumen dibuka dari kop
  useEffect(() => { board.current?.parentElement?.scrollTo(0, 0) }, [])
  const [tanggal] = useState(() => new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }))
  return (
    <div className="absolute inset-0 z-50 flex overflow-auto bg-ink/60 p-4 pt-8 backdrop-blur-[2px] short:p-2 short:pt-6" role="dialog" aria-modal="true" aria-labelledby="report-title">
      <div ref={board} className="relative m-auto w-full max-w-2xl shrink-0 rounded-2xl bg-linear-to-br from-brand-dark via-[#6b2424] to-brand-dark p-3 pt-9 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)] ring-1 ring-black/40 md:p-4 md:pt-10">
        <article className="tone-light relative overflow-hidden rounded-lg bg-[#fffdf8] text-fg shadow-inner">
          <Logo className="pointer-events-none absolute -right-12 -bottom-12 size-72 text-accent/10" title={null} />
          {/* kop */}
          <header className="relative flex items-center gap-4 border-b-4 border-double border-brand/40 px-6 pt-5 pb-4">
            <div className="grid size-16 shrink-0 place-items-center rounded-full bg-brand-dark shadow-md ring-4 ring-accent/60">
              <Logo className="size-10 text-accent" />
            </div>
            <div className="min-w-0 flex-1">
              <p className={cn(label, 'text-brand')}>Syndrome UKAI · OSCE Simulator</p>
              <h2 id="report-title" className="mt-0.5 text-2xl leading-tight font-extrabold tracking-tight md:text-3xl">Lembar Hasil Latihan</h2>
              <p className="mt-0.5 text-xs font-semibold text-fg-subtle">{exam.judul} · {tanggal}</p>
            </div>
            {total !== null && (
              <div className="text-center">
                <div className="grid size-20 place-items-center rounded-full border-4 border-ink bg-white">
                  <span className="text-3xl leading-none font-extrabold tabular-nums">{total}</span>
                </div>
                <p className={cn(label, 'mt-1 text-fg-subtle')}>Rata-rata</p>
              </div>
            )}
          </header>
          {total !== null && (
            <span className={cn('stamp absolute top-24 right-28 z-10 -rotate-12 rounded-md border-4 px-2.5 py-0.5 text-lg font-extrabold tracking-wider uppercase opacity-80', good ? 'border-success text-success' : 'border-brand text-brand')} aria-hidden>
              {good ? 'Kompeten' : 'Perlu latihan'}
            </span>
          )}

          {/* per station */}
          <div className="relative grid gap-3 px-6 py-5">
            {results.map((r) => {
              const st = exam.stations.find((s) => s.no === r.no)!
              const k = KIND[st.template]
              const n = r.nilai
              return (
                <section key={r.no} className="rounded-lg border border-line bg-white/70 p-3">
                  <div className="flex items-center gap-3">
                    <span className={cn('grid size-9 shrink-0 place-items-center rounded-full text-lg font-extrabold text-white', k.bg)}>{r.no}</span>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-extrabold">{st.judul}</h3>
                      <p className="text-xs font-semibold text-fg-subtle">{k.nama} · {mmss(r.dipakaiMs)} · <span className={r.selesaiDini ? 'text-success' : 'text-brand'}>{r.selesaiDini ? 'Selesai' : 'Waktu habis'}</span></p>
                    </div>
                    {n ? (
                      <div className="text-right">
                        <p className="text-xl leading-none font-extrabold tabular-nums">{n.skor}<span className="text-xs text-fg-subtle">/100</span></p>
                        <p className={cn('text-[11px] font-bold', n.lulusKritis ? 'text-fg-muted' : 'text-brand')}>{n.lulusKritis ? `GR ${n.global} · ${GR[n.global]}` : 'Gagal item kritis'}</p>
                      </div>
                    ) : <p className="text-xs font-semibold text-fg-subtle">Belum dinilai</p>}
                  </div>
                  {n && (
                    <>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"><div className={cn('h-full rounded-full', k.bg)} style={{ width: `${n.skor}%` }} /></div>
                      <ul className="mt-2 grid gap-1">
                        {n.items.map((it) => (
                          <li key={it.aspek} className="flex items-start gap-2 text-xs">
                            <span className="mt-0.5 flex shrink-0 gap-0.5" aria-label={`${it.skor} dari 3`}>
                              {[1, 2, 3].map((p) => <span key={p} className={cn('size-2.5 rounded-sm', p <= it.skor ? (it.skor === 3 ? 'bg-success' : 'bg-accent') : 'bg-line')} />)}
                            </span>
                            <span className={cn('flex-1', it.skor === 0 && 'text-brand')}>{it.aspek}{it.kritis && <b className="ml-1 text-[10px] text-brand uppercase">kritis</b>}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </section>
              )
            })}
            <p className="text-center text-[11px] text-fg-subtle">Skor dihitung otomatis dari rubrik latihan · bukan hasil UKAI resmi</p>
          </div>
        </article>
        <div className="mt-3 flex justify-end">
          <GameButton primary autoFocus hotkey="Enter" onClick={onRetry}><RotateCcw className="size-4" aria-hidden />Ulangi</GameButton>
        </div>
      </div>
    </div>
  )
}
