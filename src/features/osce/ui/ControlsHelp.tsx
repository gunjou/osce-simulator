import { useEffect } from 'react'
import { settingsStore, useSettings } from '../state/settings'
import { cn } from '../../../components/ui/cn'
import { Key, panel } from './gameUi'
import { useDialog } from '../state/dialog'

const ROWS: [string[], string][] = [
  [['←', '↑', '↓', '→'], 'Jalan'], [['Shift'], 'Lari'], [['Spasi'], 'Lompat'], [['W', 'A', 'S', 'D'], 'Putar kamera'],
  [['Klik + geser'], 'Putar kamera'], [['Scroll'], 'Zoom'], [['E'], 'Interaksi'], [['C'], 'Mode kamera'], [['V'], 'FPV / TPV'], [['Esc'], 'Menu'],
]

/** Panduan kontrol PC (pojok kiri bawah); H = sembunyikan/tampilkan. */
export function ControlsHelp() {
  const talking = useDialog((d) => d.open)
  const saved = useSettings().tampilKontrol
  const open = saved ?? !matchMedia('(max-height: 500px)').matches // belum pernah diatur: layar pendek tertutup agar tidak menimpa logo
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.code === 'KeyH' && !e.repeat) settingsStore.getState().set({ tampilKontrol: !(settingsStore.getState().tampilKontrol ?? !matchMedia('(max-height: 500px)').matches) }) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  if (talking) return null
  return (
    <div className={cn(panel, 'pointer-events-none absolute bottom-4 left-4 z-20 text-xs')}>
      {open && (
        <dl className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5 px-3 pt-3">
          {ROWS.map(([keys, v]) => (
            <div key={keys.join() + v} className="contents">
              <dt className="flex gap-1">{keys.map((k) => <Key key={k} k={k} />)}</dt>
              <dd className="font-semibold text-white/80">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className={cn('flex items-center gap-1.5 px-3 py-2 text-[11px] text-white/60', open && 'mt-2 border-t border-white/10')}>
        <Key k="H" />{open ? 'Sembunyikan kontrol' : 'Tampilkan kontrol'}
      </p>
    </div>
  )
}
