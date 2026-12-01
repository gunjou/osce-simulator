import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { KeyboardControls, useProgress } from '@react-three/drei'
import { Physics, type RapierRigidBody } from '@react-three/rapier'
import { isTouchDevice, keyMap } from '../engine/controls'
import { TouchControls } from '../ui/TouchControls'
import { PlayerController } from '../engine/PlayerController'
import { ThirdPersonCamera } from '../engine/ThirdPersonCamera'
import { camState, clampPitch } from '../engine/rig'
import { Building } from '../world/Building'
import { InteractionManager } from '../engine/Interactable'
import { interact } from '../engine/interaction'
import { bindDialogCamera, bindExamEffects } from '../state/examEffects'
import { DialogPanel } from '../ui/DialogPanel'
import { dialogStore } from '../state/dialog'
import { Hud } from '../ui/Hud'
import { LoadingScreen } from '../ui/LoadingScreen'
import { useReady } from '../engine/ready'
import { Fullscreen } from '../ui/Fullscreen'
import { Eye, Home, LocateFixed, PersonStanding, Rotate3d } from 'lucide-react'
import { MainMenu } from './MainMenu'
import { CharacterCreator } from './CharacterCreator'
import { ShopPanel } from './ShopPanel'
import { SettingsPanel } from '../ui/SettingsPanel'
import { useShownLoadout } from '../character/loadout'
import { useSkinUrl } from '../character/composeSkin'
import { settingsStore, useSettings } from '../state/settings'
import { examStore, useExam } from '../state/examStore'
import { GameLogo } from '../ui/GameLogo'
import { GameButton, GameDialog } from '../ui/gameUi'
import { ControlsHelp } from '../ui/ControlsHelp'
import { RotateHint } from '../ui/RotateHint'
import { FpsMeter } from '../ui/FpsMeter'
import { SPAWN } from '../world/layout'

// tombol C/V di game langsung mengubah pengaturan tersimpan (localStorage)
const setFollow = (f: (v: boolean) => boolean) => settingsStore.getState().set({ kameraIkuti: f(settingsStore.getState().kameraIkuti) })
const setFpv = (f: (v: boolean) => boolean) => settingsStore.getState().set({ fpv: f(settingsStore.getState().fpv) })

export default function OscePlay() {
  const player = useRef<RapierRigidBody>(null)
  const [touch] = useState(isTouchDevice)
  const [mode, setMode] = useState<'menu' | 'karakter' | 'toko' | 'pengaturan' | 'play'>('menu')
  const skinUrl = useSkinUrl(useShownLoadout())
  const { grafis, tampilFps } = useSettings()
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
  // Esc / tombol Menu: saat ujian berjalan minta konfirmasi (Esc lagi = batal), selain itu langsung ke menu
  const escRef = useRef(() => {})
  useEffect(() => { escRef.current = () => (confirmExit ? setConfirmExit(false) : inExam ? setConfirmExit(true) : toMenu()) })
  const start = () => {
    player.current?.setTranslation({ x: sx, y: sy + 6, z: sz }, true) // jatuh ke lantai lalu langsung main
    camState.yaw = -Math.PI / 2 // menghadap sepanjang lorong (+X)
    camState.shot = null
    setMode('play')
  }
  useEffect(enterMenu, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(bindExamEffects, [])
  useEffect(bindDialogCamera, [])
  const ready = useReady()
  const { progress } = useProgress()
  const { kameraIkuti: follow, fpv } = useSettings()
  const hudLabel = touch ? 'sr-only' : 'hidden sm:inline'
  useEffect(() => { camState.follow = follow }, [follow])
  useEffect(() => { camState.fpv = fpv; camState.pitch = clampPitch(fpv ? 0 : 0.35) }, [fpv]) // ganti mode: pandangan lurus / sudut TPV default
  useEffect(() => {
    if (mode !== 'play') return
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return
      if (e.code === 'KeyC') setFollow((f) => !f)
      if (e.code === 'KeyV') setFpv((f) => !f)
      // Spasi = lompat: lepas fokus tombol HUD (mis. FPV/TPV) agar spasi tidak ikut mengkliknya
      const el = document.activeElement
      if (e.code === 'Space' && el instanceof HTMLButtonElement && !dialogStore.getState().open && ['roam', 'active'].includes(examStore.getState().phase)) el.blur()
      if (e.code === 'KeyE') interact()
      // Esc saat percakapan = tutup dialog saja (ditangani DialogPanel), bukan menu
      if (e.code === 'Escape' && !e.defaultPrevented && !dialogStore.getState().open) escRef.current()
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
          {/* shortcut: satu shadow map 2048 untuk gedung ±44×26 m (bayangan agak kasar); ganti ke bayangan mengikuti pemain bila terlihat buruk */}
          <hemisphereLight args={['#fffaf0', '#e9e6e3', 1.1]} />
          <ambientLight intensity={0.15} />
          <directionalLight position={[6, 12, 5]} intensity={1.3} castShadow={high}
            shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03}
            shadow-camera-left={-26} shadow-camera-right={26} shadow-camera-top={22} shadow-camera-bottom={-22} shadow-camera-far={60} />
          <Physics>
            <Building />
            {skinUrl && <PlayerController bodyRef={player} textureUrl={skinUrl} start={SPAWN} frozen={mode !== 'play'} />}
            <ThirdPersonCamera target={player} />
            <InteractionManager />
          </Physics>
        </Canvas>
      </KeyboardControls>
      {mode === 'menu' && <MainMenu onStart={start} onCharacter={() => setMode('karakter')} onShop={() => setMode('toko')} onSettings={() => setMode('pengaturan')} />}
      {mode === 'pengaturan' && <SettingsPanel onClose={() => setMode('menu')} />}
      {mode === 'karakter' && <CharacterCreator onDone={() => setMode('menu')} />}
      {mode === 'toko' && <ShopPanel onBack={() => setMode('menu')} />}
      {mode === 'play' && <>
      <div className="left-safe absolute top-4 z-30 short:top-2">
        <GameLogo className="w-36 drop-shadow-lg md:w-44 short:w-28" />
      </div>
      {touch ? <TouchControls /> : <ControlsHelp />}
      <Hud touch={touch} />
      <DialogPanel touch={touch} />
      {/* HP: ikon saja agar tidak menimpa panel status station di tengah */}
      <div className="right-safe absolute top-4 z-30 flex gap-2 short:top-2">
        <GameButton hotkey={touch ? undefined : 'C'} onClick={() => setFollow((f) => !f)} aria-pressed={follow} aria-label={`Mode kamera: ${follow ? 'Ikuti' : 'Bebas'}`}>
          {follow ? <LocateFixed className="size-4" aria-hidden /> : <Rotate3d className="size-4" aria-hidden />}<span className={hudLabel}>{follow ? 'Ikuti' : 'Bebas'}</span>
        </GameButton>
        <GameButton hotkey={touch ? undefined : 'V'} onClick={() => setFpv((f) => !f)} aria-pressed={fpv} aria-label={`Sudut pandang: ${fpv ? 'orang pertama' : 'orang ketiga'}`}>
          {fpv ? <Eye className="size-4" aria-hidden /> : <PersonStanding className="size-4" aria-hidden />}<span className={hudLabel}>{fpv ? 'FPV' : 'TPV'}</span>
        </GameButton>
        <GameButton hotkey={touch ? undefined : 'Esc'} onClick={() => escRef.current()} aria-label="Menu">
          <Home className="size-4" aria-hidden /><span className={hudLabel}>Menu</span>
        </GameButton>
      </div>
      {confirmExit && (
        <GameDialog id="exit-title" role="alertdialog" kicker="Jeda" title="Keluar ke menu?"
          actions={<>
            <GameButton autoFocus hotkey="Esc" onClick={() => setConfirmExit(false)}>Lanjut ujian</GameButton>
            <GameButton primary onClick={toMenu}>Keluar</GameButton>
          </>}>
          Station yang sedang berjalan tidak tersimpan.
        </GameDialog>
      )}
      </>}
      {/* layar penuh tersedia sejak menu (layar pertama), bukan hanya saat bermain */}
      {touch && <div className={mode === 'play' ? 'right-safe absolute top-16 z-30 short:top-14' : 'right-safe absolute top-4 z-50 short:top-2'}><Fullscreen /></div>}
      {tampilFps && <FpsMeter />}
      {touch && <RotateHint />}
      <LoadingScreen progress={progress} done={ready} />
    </div>
  )
}
