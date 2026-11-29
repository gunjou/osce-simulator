import { useEffect, useRef } from 'react'
import nipplejs from 'nipplejs'
import { touchInput } from '../engine/controls'
import { CAM, camState, clamp, markManualCam } from '../engine/rig'

const SENS = 0.006

/** Joystick kiri (gerak) + area geser kanan (kamera). Render hanya di perangkat sentuh. */
export function TouchControls() {
  const left = useRef<HTMLDivElement>(null)
  const last = useRef<{ id: number; x: number; y: number } | null>(null)

  useEffect(() => {
    const zone = left.current
    if (!zone) return
    const joy = nipplejs.create({ zone, mode: 'dynamic', size: 110, color: 'white' })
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
          camState.yaw -= (e.clientX - l.x) * SENS
          markManualCam()
          camState.pitch = clamp(camState.pitch + (e.clientY - l.y) * SENS, CAM.minPitch, CAM.maxPitch)
          last.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
        }}
        onPointerUp={() => { last.current = null }}
        onPointerCancel={() => { last.current = null }}
      />
      <div className="absolute inset-0 z-50 hidden flex-col items-center justify-center gap-3 bg-slate-900 text-white portrait:flex">
        <div className="text-5xl">⟳</div>
        <p className="text-lg font-semibold">Putar perangkat ke mode landscape</p>
      </div>
    </>
  )
}
