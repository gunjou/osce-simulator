import { useEffect, useRef } from 'react'
import nipplejs from 'nipplejs'
import { ChevronsUp } from 'lucide-react'
import { touchInput } from '../engine/controls'
import { settingsStore } from '../state/settings'
import { camState, clampPitch, markManualCam } from '../engine/rig'

const SENS = 0.006

/** Joystick kiri (gerak) + area geser kanan (kamera). Render hanya di perangkat sentuh. */
export function TouchControls() {
  const left = useRef<HTMLDivElement>(null)
  const last = useRef<{ id: number; x: number; y: number } | null>(null)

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
      <div ref={left} className="absolute bottom-0 left-0 h-3/4 w-1/2 touch-none select-none" />
      <div
        className="absolute bottom-0 right-0 h-3/4 w-1/2 touch-none select-none"
        onPointerDown={(e) => { last.current = { id: e.pointerId, x: e.clientX, y: e.clientY } }}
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
      <button type="button" aria-label="Lompat" onPointerDown={(e) => { e.stopPropagation(); touchInput.jump = true }}
        className="right-safe absolute bottom-30 z-30 grid size-14 touch-none place-items-center rounded-full border-2 border-white/40 bg-black/35 text-white select-none active:scale-95 active:bg-accent short:bottom-26">
        <ChevronsUp className="size-7" aria-hidden />
      </button>
    </>
  )
}
