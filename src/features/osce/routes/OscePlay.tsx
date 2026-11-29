import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { KeyboardControls } from '@react-three/drei'
import { Physics, type RapierRigidBody } from '@react-three/rapier'
import { isTouchDevice, keyMap } from '../engine/controls'
import { TouchControls } from '../ui/TouchControls'
import { PlayerController } from '../engine/PlayerController'
import { ThirdPersonCamera } from '../engine/ThirdPersonCamera'
import { camState } from '../engine/rig'
import { Building } from '../world/Building'
import { SPAWN } from '../world/layout'

export default function OscePlay() {
  const player = useRef<RapierRigidBody>(null)
  const [touch] = useState(isTouchDevice)
  // shortcut: skin dari ?skin= (apoteker | apoteker-wanita | apoteker-hijab | a..r) sampai Lemari + loadout server ada
  useEffect(() => { camState.yaw = -Math.PI / 2 }, []) // mulai menghadap sepanjang lorong (+X)
  const [follow, setFollow] = useState(camState.follow)
  useEffect(() => { camState.follow = follow }, [follow])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.code === 'KeyC' && !e.repeat) setFollow((f) => !f) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  const skin = new URLSearchParams(location.search).get('skin') ?? 'apoteker'
  return (
    <div className="relative h-full bg-slate-900">
      <KeyboardControls map={keyMap}>
        <Canvas shadows camera={{ fov: 60, near: 0.1 }} className="cursor-grab active:cursor-grabbing">
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 10, 4]} intensity={1.2} castShadow />
          <Physics>
            <Building />
            <PlayerController bodyRef={player} skin={skin} start={SPAWN} />
            <ThirdPersonCamera target={player} />
          </Physics>
        </Canvas>
      </KeyboardControls>
      {touch ? <TouchControls /> : (
        <div className="pointer-events-none absolute top-4 left-4 rounded bg-white/90 px-3 py-2 text-xs leading-5 text-slate-800">
          WASD gerak · Shift lari · Tahan klik + geser atau ← → ↑ ↓ putar kamera · Scroll zoom · C mode kamera
        </div>
      )}
      <button
        type="button"
        onClick={() => setFollow((f) => !f)}
        aria-pressed={follow}
        className="absolute top-4 right-4 z-10 rounded bg-white/90 px-3 py-2 text-xs font-semibold text-slate-800 shadow hover:bg-white focus-visible:outline-2 focus-visible:outline-teal-600"
      >
        Kamera: {follow ? 'Ikuti' : 'Bebas'}
      </button>
    </div>
  )
}
