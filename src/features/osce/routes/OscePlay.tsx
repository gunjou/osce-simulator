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
import { InteractionManager } from '../engine/Interactable'
import { interact } from '../engine/interaction'
import { bindExamEffects } from '../state/examEffects'
import { Hud } from '../ui/Hud'
import { Fullscreen } from '../ui/Fullscreen'
import { SPAWN } from '../world/layout'

export default function OscePlay() {
  const player = useRef<RapierRigidBody>(null)
  const [touch] = useState(isTouchDevice)
  // shortcut: skin dari ?skin= (apoteker | apoteker-wanita | apoteker-hijab | a..r) sampai Lemari + loadout server ada
  useEffect(() => { camState.yaw = -Math.PI / 2 }, []) // mulai menghadap sepanjang lorong (+X)
  useEffect(bindExamEffects, [])
  const [follow, setFollow] = useState(camState.follow)
  useEffect(() => { camState.follow = follow }, [follow])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return
      if (e.code === 'KeyC') setFollow((f) => !f)
      if (e.code === 'KeyE') interact()
    }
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
            <InteractionManager />
          </Physics>
        </Canvas>
      </KeyboardControls>
      {touch && <Fullscreen />}
      {touch ? <TouchControls /> : (
        <div className="pointer-events-none absolute bottom-4 left-4 max-w-xs rounded bg-white/90 px-3 py-2 text-xs leading-5 text-slate-800">
          ← → ↑ ↓ jalan · Shift lari · WASD atau tahan klik + geser putar kamera · Scroll zoom · E interaksi · C mode kamera
        </div>
      )}
      <Hud touch={touch} />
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
