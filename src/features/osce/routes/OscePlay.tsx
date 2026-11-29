import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { KeyboardControls, useProgress } from '@react-three/drei'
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
import { LoadingScreen } from '../ui/LoadingScreen'
import { useReady } from '../engine/ready'
import { Fullscreen } from '../ui/Fullscreen'
import { Video, VideoOff } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { Logo } from '../../../components/ui/Logo'
import { SPAWN } from '../world/layout'

export default function OscePlay() {
  const player = useRef<RapierRigidBody>(null)
  const [touch] = useState(isTouchDevice)
  // shortcut: skin dari ?skin= (apoteker | apoteker-wanita | apoteker-hijab | a..r) sampai Lemari + loadout server ada
  useEffect(() => { camState.yaw = -Math.PI / 2 }, []) // mulai menghadap sepanjang lorong (+X)
  useEffect(bindExamEffects, [])
  const ready = useReady()
  const { progress } = useProgress()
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
    <div className="relative h-full bg-linear-to-b from-brand-dark to-ink">
      <KeyboardControls map={keyMap}>
        <Canvas shadows camera={{ fov: 60, near: 0.1 }} className="cursor-grab active:cursor-grabbing">
          {/* langit hangat dari atas, pantulan lantai dari bawah; satu matahari ber-bayangan meliputi gedung */}
          <hemisphereLight args={['#fffaf0', '#e9e6e3', 1.1]} />
          <ambientLight intensity={0.15} />
          <directionalLight position={[6, 12, 5]} intensity={1.3} castShadow
            shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03}
            shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-camera-far={40} />
          <Physics>
            <Building />
            <PlayerController bodyRef={player} skin={skin} start={SPAWN} />
            <ThirdPersonCamera target={player} />
            <InteractionManager />
          </Physics>
        </Canvas>
      </KeyboardControls>
      <div className="absolute top-4 left-4 z-30 flex items-center gap-2">
        <div className="tone-brand flex items-center gap-2 rounded-lg py-1.5 pr-3 pl-2 shadow-sm">
          <Logo className="size-6" />
          <span className="text-sm leading-tight font-bold">OSCE <span className="text-highlight">Simulator</span></span>
        </div>
        {touch && <Fullscreen />}
      </div>
      {touch ? <TouchControls /> : (
        <dl className="tone-light pointer-events-none absolute bottom-4 left-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg border border-line bg-bg/95 px-3 py-2.5 text-xs">
          {[['← → ↑ ↓', 'Jalan'], ['Shift', 'Lari'], ['W A S D', 'Putar kamera (atau tahan klik + geser)'], ['Scroll', 'Zoom'], ['E', 'Interaksi'], ['C', 'Mode kamera']].map(([k, v]) => (
            <div key={k} className="contents"><dt><kbd className="rounded-md border border-line bg-surface px-1.5 py-0.5 font-sans font-semibold text-fg">{k}</kbd></dt><dd className="text-fg-muted">{v}</dd></div>
          ))}
        </dl>
      )}
      <Hud touch={touch} />
      <Button variant="secondary" size="sm" onClick={() => setFollow((f) => !f)} aria-pressed={follow} className="absolute top-4 right-4 z-10 shadow-sm">
        {follow ? <Video className="size-4" aria-hidden /> : <VideoOff className="size-4" aria-hidden />}Kamera: {follow ? 'Ikuti' : 'Bebas'}
      </Button>
      <LoadingScreen progress={progress} done={ready} />
    </div>
  )
}
