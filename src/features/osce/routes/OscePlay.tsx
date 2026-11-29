import { useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { KeyboardControls } from '@react-three/drei'
import { CuboidCollider, Physics, RigidBody, type RapierRigidBody } from '@react-three/rapier'
import { isTouchDevice, keyMap } from '../engine/controls'
import { TouchControls } from '../ui/TouchControls'
import { PlayerController } from '../engine/PlayerController'
import { ThirdPersonCamera } from '../engine/ThirdPersonCamera'

type Box = { p: [number, number, number]; s: [number, number, number] }
// shortcut: ruang uji 6×6 m + lorong untuk mengetes collision kamera; diganti level gedung (item lorong + 3 pintu).
const WALLS: Box[] = [
  { p: [0, 1.5, -3], s: [6, 3, 0.2] },
  { p: [-3, 1.5, 0], s: [0.2, 3, 6] },
  { p: [3, 1.5, 0], s: [0.2, 3, 6] },
  { p: [-2, 1.5, 3], s: [2, 3, 0.2] },
  { p: [2, 1.5, 3], s: [2, 3, 0.2] }, // celah pintu 2 m di tengah
  { p: [-1.5, 1.5, 7], s: [0.2, 3, 8] },
  { p: [1.5, 1.5, 7], s: [0.2, 3, 8] },
]

function Level() {
  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[20, 0.5, 20]} position={[0, -0.5, 0]} />
        <mesh receiveShadow position={[0, -0.5, 0]}><boxGeometry args={[40, 1, 40]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
      </RigidBody>
      {WALLS.map((w, i) => (
        <RigidBody key={i} type="fixed" position={w.p}>
          <mesh castShadow receiveShadow><boxGeometry args={w.s} /><meshStandardMaterial color="#e2e8f0" /></mesh>
        </RigidBody>
      ))}
      <RigidBody type="fixed" position={[1.5, 0.45, -2.2]}>
        <mesh castShadow><boxGeometry args={[2, 0.9, 0.8]} /><meshStandardMaterial color="#0ea5e9" /></mesh>
      </RigidBody>
    </>
  )
}

export default function OscePlay() {
  const player = useRef<RapierRigidBody>(null)
  const [touch] = useState(isTouchDevice)
  // shortcut: skin dari ?skin= (apoteker | apoteker-wanita | apoteker-hijab | a..r) sampai Lemari + loadout server ada
  const skin = new URLSearchParams(location.search).get('skin') ?? 'apoteker'
  return (
    <div className="relative h-full bg-slate-900">
      <KeyboardControls map={keyMap}>
        <Canvas shadows camera={{ fov: 60, near: 0.1 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 10, 4]} intensity={1.2} castShadow />
          <Physics>
            <Level />
            <PlayerController bodyRef={player} skin={skin} start={[0, 1, 8]} />
            <ThirdPersonCamera target={player} />
          </Physics>
        </Canvas>
      </KeyboardControls>
      {touch ? <TouchControls /> : (
        <div className="pointer-events-none absolute top-4 left-4 rounded bg-white/90 px-3 py-2 text-xs leading-5 text-slate-800">
          Klik layar untuk kunci mouse · WASD gerak · Shift lari · Scroll zoom · Esc lepas mouse
        </div>
      )}
    </div>
  )
}
