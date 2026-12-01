import { cn } from '../../../components/ui/cn'
import { useDialog } from '../state/dialog'
import { useEffect, useRef, useState } from 'react'
import nipplejs from 'nipplejs'
import { touchInput } from '../engine/controls'
import { settingsStore } from '../state/settings'
import { camState, clampPitch, markManualCam } from '../engine/rig'

const SENS = 0.006

const hintCls = 'pointer-events-none absolute z-20 rounded-md bg-ink/70 px-2 py-1 text-[11px] font-semibold text-white/90'

/** Joystick kiri (gerak) + area geser kanan (kamera). Render hanya di perangkat sentuh. */
export function TouchControls() {
  const left = useRef<HTMLDivElement>(null)
  const talking = useDialog((d) => d.open)
  const [hint, setHint] = useState(true)
  useEffect(() => { const t = setTimeout(() => setHint(false), 10_000); return () => clearTimeout(t) }, []) // petunjuk kontrol HP hanya di awal
  const last = useRef<{ id: number; x: number; y: number } | null>(null)
  const lastTap = useRef<{ at: number; x: number; y: number } | null>(null)

  useEffect(() => {
    const zone = left.current
    if (!zone) return
    // static: joystick selalu terlihat agar pemain HP tahu cara bergerak; sentuhan di mana pun di zona kiri tetap menggerakkannya
    const joy = nipplejs.create({ zone, mode: 'static', position: { left: 'calc(env(safe-area-inset-left) + 96px)', bottom: '96px' }, restOpacity: 0.9, size: 110, color: { front: '#eab308', back: 'rgb(255 255 255 / 0.35)' } }) // accent
    joy.on('move', (e) => { touchInput.x = e.data.vector.x; touchInput.y = e.data.vector.y })
    joy.on('end', () => { touchInput.x = 0; touchInput.y = 0 })
    return () => { joy.destroy(); touchInput.x = 0; touchInput.y = 0 }
  }, [])

  return (
    <>
      {/* saat interaksi (menu aksi di bawah) joystick disembunyikan karena belum terpakai */}
      <div ref={left} className={cn('absolute bottom-0 left-0 h-3/4 w-1/2 touch-none select-none', talking && 'invisible')} />
      {hint && !talking && (
        <>
          <p className={cn(hintCls, 'left-[calc(env(safe-area-inset-left)+40px)] bottom-[170px]')}>Geser untuk jalan</p>
          <p className={cn(hintCls, 'right-safe top-1/2 -translate-y-1/2')}>Geser: putar kamera · Ketuk 2×: lompat</p>
        </>
      )}
      <div
        className="absolute bottom-0 right-0 h-3/4 w-1/2 touch-none select-none"
        onPointerDown={(e) => {
          // ketuk dua kali di area kosong kanan = lompat (tombol Lompat disembunyikan di HP)
          const t = lastTap.current
          if (t && e.timeStamp - t.at < 300 && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 40) { touchInput.jump = true; lastTap.current = null }
          else lastTap.current = { at: e.timeStamp, x: e.clientX, y: e.clientY }
          last.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
        }}
        onPointerMove={(e) => {
          const l = last.current
          if (!l || l.id !== e.pointerId) return
          const k = SENS * settingsStore.getState().sensitivitas
          camState.yaw -= (e.clientX - l.x) * k
          markManualCam()
          camState.pitch = clampPitch(camState.pitch + (e.clientY - l.y) * k)
          last.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
        }}
        onPointerUp={() => { last.current = null }}
        onPointerCancel={() => { last.current = null }}
      />
    </>
  )
}
