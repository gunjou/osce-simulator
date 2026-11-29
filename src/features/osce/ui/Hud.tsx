import { useEffect, useState } from 'react'
import { interact } from '../engine/interaction'
import { usePrompt } from '../engine/prompt'
import { examStore, useExam } from '../state/examStore'

const mmss = (ms: number) => {
  const t = Math.max(0, Math.ceil(ms / 1000))
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

/** HUD ujian: timer, prompt interaksi, panel soal, dan ringkasan akhir. Juga menjalankan tick timer. */
export function Hud({ touch }: { touch: boolean }) {
  const [now, setNow] = useState(() => Date.now())
  const { exam, idx, phase, endsAt, results } = useExam((s) => s)
  const prompt = usePrompt()
  const st = exam.stations[idx]

  useEffect(() => {
    const id = setInterval(() => { const t = Date.now(); examStore.getState().tick(t); setNow(t) }, 250)
    return () => clearInterval(id)
  }, [])

  return (
    <>
      {(phase === 'reading' || phase === 'active') && st && (
        <div className="absolute top-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-full bg-slate-900/85 px-4 py-2 text-sm text-white shadow">
          <span className="font-semibold">Station {st.no}</span>
          <span className="text-slate-300">{phase === 'reading' ? 'Waktu baca' : 'Waktu station'}</span>
          <span className={`font-mono text-base tabular-nums ${endsAt - now < 60_000 ? 'text-amber-300' : ''}`}>{mmss(endsAt - now)}</span>
          {phase === 'active' && (
            <button type="button" onClick={() => examStore.getState().finish(Date.now(), true)}
              className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-900 hover:bg-slate-100">
              Selesai
            </button>
          )}
        </div>
      )}

      {phase === 'roam' && idx > 0 && st && (
        <div className="pointer-events-none absolute top-16 left-1/2 z-20 -translate-x-1/2 rounded bg-amber-400 px-3 py-1 text-sm font-semibold text-slate-900">
          Lanjut ke station {st.no} — ikuti panah
        </div>
      )}

      {prompt && phase === 'roam' && (touch ? (
        <button type="button" onClick={interact}
          className="absolute right-6 bottom-6 z-30 rounded-full bg-teal-600 px-5 py-4 text-sm font-bold text-white shadow-lg active:bg-teal-700">
          Interaksi
        </button>
      ) : (
        <div className="pointer-events-none absolute bottom-8 left-1/2 z-20 -translate-x-1/2 rounded bg-slate-900/85 px-4 py-2 text-sm text-white">
          <kbd className="mr-2 rounded bg-white px-1.5 py-0.5 font-mono text-xs font-bold text-slate-900">E</kbd>{prompt}
        </div>
      ))}

      {phase === 'reading' && st && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true" aria-labelledby="brief-title">
          <div className="max-h-full w-full max-w-lg overflow-auto rounded-lg bg-white p-5 text-slate-800 shadow-xl">
            <p className="text-xs font-semibold tracking-wide text-teal-700 uppercase">Station {st.no} · {st.template}</p>
            <h2 id="brief-title" className="mt-1 text-lg font-bold">{st.judul}</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div><dt className="font-semibold">Waktu</dt><dd>{exam.stationDetik >= 60 ? `${Math.round(exam.stationDetik / 60)} menit` : `${exam.stationDetik} detik`}</dd></div>
              <div><dt className="font-semibold">Tujuan</dt><dd>{st.tujuan}</dd></div>
              <div><dt className="font-semibold">Kompetensi</dt><dd><ul className="list-disc pl-5">{st.kompetensi.map((k) => <li key={k}>{k}</li>)}</ul></dd></div>
              <div><dt className="font-semibold">Instruksi peserta</dt><dd>{st.instruksi}</dd></div>
            </dl>
            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="text-sm text-slate-500">Pintu dibuka dalam <span className="font-mono tabular-nums">{mmss(endsAt - now)}</span></span>
              <button type="button" autoFocus onClick={() => examStore.getState().start(Date.now())}
                className="rounded bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700">
                Mulai sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === 'finished' && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-900/60 p-4" role="dialog" aria-modal="true" aria-labelledby="done-title">
          <div className="w-full max-w-md rounded-lg bg-white p-5 text-slate-800 shadow-xl">
            <h2 id="done-title" className="text-lg font-bold">Semua station selesai</h2>
            <p className="mt-1 text-sm text-slate-500">Skor per station muncul setelah penilaian rubrik dibuat.</p>
            <table className="mt-3 w-full text-sm">
              <thead><tr className="text-left text-slate-500"><th className="py-1">Station</th><th>Waktu dipakai</th><th>Status</th></tr></thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.no} className="border-t border-slate-200">
                    <td className="py-1">{r.no} · {exam.stations.find((s) => s.no === r.no)?.judul}</td>
                    <td className="font-mono tabular-nums">{mmss(r.dipakaiMs)}</td>
                    <td>{r.selesaiDini ? 'Selesai' : 'Waktu habis'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button type="button" autoFocus onClick={() => location.reload()} className="mt-4 rounded bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700">
              Ulangi
            </button>
          </div>
        </div>
      )}
    </>
  )
}
