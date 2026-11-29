import { Clock, DoorOpen, Target } from 'lucide-react'
import { Logo } from '../../../components/ui/Logo'
import { cn } from '../../../components/ui/cn'
import type { Exam, StationBrief } from '../data/demoExam'
import { GameButton } from './gameUi'

// Warna & nama per template (selaras etiket pintu di world/Props.tsx)
const KIND = {
  konseling: { nama: 'Konseling', bg: 'bg-brand', text: 'text-brand', ring: 'border-brand' },
  racik: { nama: 'Racik', bg: 'bg-accent-dark', text: 'text-accent-dark', ring: 'border-accent-dark' },
  distribusi: { nama: 'Distribusi', bg: 'bg-green-700', text: 'text-green-700', ring: 'border-green-700' },
} as const
const label = 'text-[10px] font-extrabold tracking-[0.22em] uppercase'

/** Lembar soal station di atas papan klip (layout "papan"), dengan identitas Syndrome. */
export function BriefBoard({ exam, st, countdown, durasi, onStart }: { exam: Exam; st: StationBrief; countdown: string; durasi: string; onStart: () => void }) {
  const k = KIND[st.template]
  return (
    <div className="absolute inset-0 z-50 flex overflow-auto bg-ink/60 p-4 pt-8 backdrop-blur-[2px] short:p-2 short:pt-6" role="dialog" aria-modal="true" aria-labelledby="brief-title">
      {/* papan: bingkai merah tua bertekstur + klip logam berlogo */}
      <div className="relative m-auto w-full max-w-2xl rounded-2xl bg-linear-to-br from-brand-dark via-[#6b2424] to-brand-dark p-3 pt-9 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)] ring-1 ring-black/40 md:p-4 md:pt-10 short:pt-7">
        <div className="absolute top-0 left-1/2 z-10 flex h-14 w-44 -translate-x-1/2 -translate-y-1/3 items-center justify-center gap-2 rounded-xl border-b-4 border-zinc-500 bg-linear-to-b from-zinc-100 via-zinc-300 to-zinc-400 shadow-lg">
          <Logo className="size-7 text-accent drop-shadow-[0_1px_0_rgb(0_0_0/0.35)]" title={null} />
          <span className="text-[11px] leading-tight font-extrabold text-zinc-700 uppercase">Syndrome<br />UKAI</span>
        </div>

        <article className="tone-light relative overflow-hidden rounded-lg bg-[#fffdf8] text-fg shadow-inner">
          <Logo className="pointer-events-none absolute -right-10 -bottom-10 size-64 text-accent/10" title={null} />
          {/* kop lembar */}
          <header className="flex items-start gap-4 border-b-2 border-dashed border-line px-6 pt-5 pb-4 short:pt-3 short:pb-2">
            <div className="min-w-0 flex-1">
              <p className={cn(label, k.text)}>Lembar soal · Station {st.no} dari {exam.stations.length}</p>
              <h2 id="brief-title" className="mt-1 text-2xl leading-tight font-extrabold tracking-tight md:text-3xl short:text-xl">{st.judul}</h2>
              <p className="mt-1 text-xs font-semibold text-fg-subtle">{exam.judul} · OSCE Simulator</p>
            </div>
            <div className={cn('grid size-16 shrink-0 -rotate-6 place-items-center rounded-full border-4 text-white shadow-md', k.bg, k.ring)}>
              <span className="text-center leading-none"><span className="block text-[9px] font-bold tracking-widest uppercase opacity-80">No</span><span className="text-3xl font-extrabold">{st.no}</span></span>
            </div>
          </header>

          {/* ringkasan cepat */}
          <div className="flex flex-wrap gap-2 px-6 pt-4">
            <span className="flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs font-bold"><Clock className="size-3.5" aria-hidden />{durasi}</span>
            <span className={cn('rounded-full px-3 py-1 text-xs font-bold text-white', k.bg)}>{k.nama}</span>
            <span className="flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 text-xs font-bold text-white"><DoorOpen className="size-3.5" aria-hidden />Pintu dibuka <span className="font-mono tabular-nums">{countdown}</span></span>
          </div>

          <div className="grid gap-5 px-6 py-5 md:grid-cols-[1fr_1.1fr] short:grid-cols-[1fr_1.1fr] short:gap-4 short:py-3">
            <div className="space-y-4">
              <section>
                <h3 className={cn(label, 'flex items-center gap-1.5 text-fg-subtle')}><Target className="size-3.5" aria-hidden />Tujuan</h3>
                <p className="mt-1 text-sm font-semibold">{st.tujuan}</p>
              </section>
              <section>
                <h3 className={cn(label, 'text-fg-subtle')}>Kompetensi dinilai</h3>
                <ul className="mt-2 space-y-1.5">
                  {st.kompetensi.map((c) => (
                    <li key={c} className="flex items-center gap-2 text-sm"><span className={cn('size-4 shrink-0 rounded-sm border-2', k.ring)} aria-hidden />{c}</li>
                  ))}
                </ul>
              </section>
            </div>
            {/* instruksi = catatan tempel, paling menonjol */}
            <section className="relative rotate-1 rounded-sm bg-accent-50 p-4 shadow-[0_8px_16px_-8px_rgb(0_0_0/0.35)] ring-1 ring-accent/30">
              <span className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-2 bg-accent/40" aria-hidden />
              <h3 className={cn(label, 'text-accent-dark')}>Instruksi peserta</h3>
              <p className="mt-1.5 text-sm leading-relaxed font-medium">{st.instruksi}</p>
            </section>
          </div>
        </article>

        <div className="flex items-center justify-between gap-3 px-1 pt-3">
          <span className="text-xs font-semibold text-white/60">Baca dengan teliti — waktu station mulai saat pintu dibuka.</span>
          <GameButton primary autoFocus hotkey="Enter" onClick={onStart}>Mulai sekarang</GameButton>
        </div>
      </div>
    </div>
  )
}
