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
import { Home, Video, VideoOff } from 'lucide-react'
import { MainMenu } from './MainMenu'
import { CharacterCreator } from './CharacterCreator'
import { useLoadout } from '../character/loadout'
import { useSkinUrl } from '../character/composeSkin'
import { settingsStore, useSettings } from '../state/settings'
import { examStore, useExam } from '../state/examStore'
import { Button } from '../../../components/ui/Button'
import { Logo } from '../../../components/ui/Logo'
import { SPAWN } from '../world/layout'

export default function OscePlay() {
  const player = useRef<RapierRigidBody>(null)
  const [touch] = useState(isTouchDevice)
  const [mode, setMode] = useState<'menu' | 'karakter' | 'play'>('menu')
  const skinUrl = useSkinUrl(useLoadout())
  const { grafis } = useSettings()
  const high = grafis === 'tinggi'
  const inExam = useExam((s) => s.phase === 'reading' || s.phase === 'active')
  const [confirmExit, setConfirmExit] = useState(false)
  const [sx, sy, sz] = SPAWN
  const enterMenu = () => {
    examStore.getState().reset() // kembali ke menu = sesi baru
    player.current?.setTranslation({ x: sx, y: sy, z: sz }, true)
    // kamera menu: dari depan-kanan (dinding selatan di z 5,9), karakter di kanan layar
    camState.shot = { pos: [sx + 1.2, 1.8, sz + 2.7], look: [sx - 1.6, 1, sz - 0.4] }
  }
  const toMenu = () => { enterMenu(); setConfirmExit(false); setMode('menu') }
  const start = () => {
    player.current?.setTranslation({ x: sx, y: sy + 6, z: sz }, true) // jatuh ke lantai lalu langsung main
    camState.yaw = -Math.PI / 2 // menghadap sepanjang lorong (+X)
    camState.shot = null
    setMode('play')
  }
  useEffect(enterMenu, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(bindExamEffects, [])
  const ready = useReady()
  const { progress } = useProgress()
  const [follow, setFollow] = useState(() => settingsStore.getState().kameraIkuti)
  useEffect(() => { camState.follow = follow }, [follow])
  useEffect(() => {
    if (mode !== 'play') return
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return
      if (e.code === 'KeyC') setFollow((f) => !f)
      if (e.code === 'KeyE') interact()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mode])
  return (
    <div className="relative h-full bg-linear-to-b from-brand-dark to-ink">
      <KeyboardControls map={keyMap}>
        {/* grafis rendah (HP): tanpa bayangan, resolusi render 1x */}
        <Canvas shadows={high} dpr={high ? [1, 2] : 1} camera={{ fov: 60, near: 0.1 }} className="cursor-grab active:cursor-grabbing">
          {/* langit hangat dari atas, pantulan lantai dari bawah; satu matahari ber-bayangan meliputi gedung */}
          <hemisphereLight args={['#fffaf0', '#e9e6e3', 1.1]} />
          <ambientLight intensity={0.15} />
          <directionalLight position={[6, 12, 5]} intensity={1.3} castShadow={high}
            shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03}
            shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-camera-far={40} />
          <Physics>
            <Building />
            {skinUrl && <PlayerController bodyRef={player} textureUrl={skinUrl} start={SPAWN} frozen={mode !== 'play'} />}
            <ThirdPersonCamera target={player} />
            <InteractionManager />
          </Physics>
        </Canvas>
      </KeyboardControls>
      {mode === 'menu' && <MainMenu onStart={start} onCharacter={() => setMode('karakter')} />}
      {mode === 'karakter' && <CharacterCreator onDone={() => setMode('menu')} />}
      {mode === 'play' && <>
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
      <div className="absolute top-4 right-4 z-30 flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => setFollow((f) => !f)} aria-pressed={follow} className="shadow-sm">
          {follow ? <Video className="size-4" aria-hidden /> : <VideoOff className="size-4" aria-hidden />}<span className="hidden sm:inline">Kamera: </span>{follow ? 'Ikuti' : 'Bebas'}
        </Button>
        <Button variant="secondary" size="sm" onClick={() => (inExam ? setConfirmExit(true) : toMenu())} className="shadow-sm">
          <Home className="size-4" aria-hidden />Menu
        </Button>
      </div>
      {confirmExit && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" role="alertdialog" aria-modal="true" aria-labelledby="exit-title">
          <div className="tone-light w-full max-w-sm rounded-xl border border-line bg-bg p-6">
            <h2 id="exit-title" className="text-lg font-bold tracking-tight text-fg">Keluar ke menu?</h2>
            <p className="mt-1 text-sm text-fg-muted">Station yang sedang berjalan tidak tersimpan.</p>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="secondary" autoFocus onClick={() => setConfirmExit(false)}>Lanjut ujian</Button>
              <Button variant="brand" onClick={toMenu}>Keluar</Button>
            </div>
          </div>
        </div>
      )}
      </>}
      <LoadingScreen progress={progress} done={ready} />
    </div>
  )
}
