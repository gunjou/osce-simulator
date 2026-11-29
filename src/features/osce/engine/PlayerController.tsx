import { useEffect, useRef, type RefObject } from 'react'
import { createPortal, useFrame, useThree } from '@react-three/fiber'
import { useKeyboardControls } from '@react-three/drei'
import { CapsuleCollider, RigidBody, useRapier, type RapierRigidBody } from '@react-three/rapier'
import type { Group, Mesh, Material } from 'three'
import type { KinematicCharacterController } from '@dimforge/rapier3d-compat'
import { touchInput, type Control } from './controls'
import { playerPos } from './interaction'
import { examStore } from '../state/examStore'
import { dialogStore } from '../state/dialog'
import { FOLLOW, MOVE, approach, rotateXZ, camState, clamp, followYaw, gaitFor, moveDir, type Gait } from './rig'
import { Suspense } from 'react'
import { CharacterModel } from '../character/CharacterModel'

const GRAVITY = 20, TURN = 10, LAND_V = 6, JUMP_V = 6 // lompatan ±0,9 m
const SLIP_ANGLES = [25, -25, 50, -50, 75, -75]
const HIDE_ARM = 0.9 // kamera lebih dekat dari ini -> sembunyikan karakter agar tidak menembus kepala
const RADIUS = 0.3, HALF = 0.5 // kapsul tinggi total 1.6 m (sama dengan model)

export function PlayerController({ bodyRef, textureUrl, start = [0, 1, 0], frozen = false }: { bodyRef: RefObject<RapierRigidBody | null>; textureUrl: string; start?: [number, number, number]; frozen?: boolean }) {
  const gait = useRef<Gait>({ motion: 'idle', rate: 1 })
  const vel = useRef({ x: 0, z: 0 })
  const { world } = useRapier()
  const ctrl = useRef<KinematicCharacterController | null>(null)
  const model = useRef<Group>(null)
  const vy = useRef(0)
  const grounded = useRef(false)
  const squash = useRef(0) // 1 = baru mendarat keras, meluruh ke 0
  const [, getKeys] = useKeyboardControls<Control>()

  useEffect(() => {
    // offset 0.05: jarak aman ke dinding; terlalu kecil membuat kontak dinding+lantai macet (tidak meluncur).
    // Tanpa autostep: gedung tanpa anak tangga, dan autostep sering 'menyangkut' di sudut dinding.
    const c = world.createCharacterController(0.05)
    c.enableSnapToGround(0.3)
    c.setSlideEnabled(true)
    ctrl.current = c
    if (import.meta.env.DEV) Object.assign((window as unknown as { __osce: object }).__osce, { world, ctrl: c })
    return () => { world.removeCharacterController(c); ctrl.current = null }
  }, [world])

  useFrame((_, rawDt) => {
    const body = bodyRef.current, c = ctrl.current
    if (!body || !c) return
    const dt = Math.min(rawDt, 0.05)
    const phase = examStore.getState().phase
    const locked = frozen || phase === 'reading' || phase === 'finished' || dialogStore.getState().open // panel/dialog terbuka: karakter diam // panel soal / hasil terbuka: karakter diam
    const k = locked ? { forward: false, back: false, left: false, right: false, run: false, jump: false } : getKeys()
    const ti = locked ? { x: 0, y: 0 } : touchInput
    const fwd = clamp(+k.forward - +k.back + ti.y, -1, 1)
    const side = clamp(+k.right - +k.left + ti.x, -1, 1)
    const [dx, dz] = moveDir(fwd, side, camState.yaw)
    // joystick ditekan penuh = lari, seperti Shift
    const running = k.run || Math.hypot(ti.x, ti.y) > 0.9
    const speed = running ? MOVE.run : MOVE.walk
    // percepatan/perlambatan halus, bukan langsung melesat/berhenti
    const v = vel.current, rate = dx || dz ? MOVE.accel : MOVE.decel
    v.x = approach(v.x, dx * speed, rate, dt)
    v.z = approach(v.z, dz * speed, rate, dt)
    if ((k.jump || (!locked && touchInput.jump)) && grounded.current) { vy.current = JUMP_V; grounded.current = false }
    touchInput.jump = false
    vy.current -= GRAVITY * dt

    const collider = body.collider(0)
    const want = { x: v.x * dt, y: vy.current * dt, z: v.z * dt }
    c.computeColliderMovement(collider, want)
    grounded.current = c.computedGrounded() && vy.current <= 0 // saat naik jangan dianggap menapak (lompatan terpotong)
    if (grounded.current) {
      if (vy.current < -LAND_V) squash.current = Math.min(1, -vy.current / 15) // mendarat: badan tergencet sesaat
      vy.current = 0
    }
    let m = c.computedMovement()
    // terjepit di sudut tajam (ujung dinding/kusen): character controller Rapier kadang menahan gerak
    // walau ada arah bebas. Coba arah yang diputar sedikit demi sedikit, pakai yang bergerak paling jauh.
    const wantH = Math.hypot(want.x, want.z)
    if (wantH > 1e-4 && Math.hypot(m.x, m.z) < wantH * 0.3) {
      let best = { x: m.x, y: m.y, z: m.z }, bestH = Math.hypot(m.x, m.z)
      for (const deg of SLIP_ANGLES) {
        const [x, z] = rotateXZ(want.x, want.z, deg)
        c.computeColliderMovement(collider, { x, y: want.y, z })
        const a = c.computedMovement(), h = Math.hypot(a.x, a.z)
        if (h > bestH + 1e-5) { best = { x: a.x, y: a.y, z: a.z }; bestH = h }
        if (bestH > wantH * 0.5) break // cukup baik, hemat query
      }
      m = best
    }
    const p = body.translation()
    body.setNextKinematicTranslation({ x: p.x + m.x, y: p.y + m.y, z: p.z + m.z })
    playerPos.x = p.x + m.x; playerPos.z = p.z + m.z

    // animasi dari kecepatan nyata (setelah tabrakan): menabrak dinding = berhenti melangkah
    const real = Math.hypot(m.x, m.z) / dt
    gait.current = gaitFor(real)

    const sp = Math.hypot(v.x, v.z)
    if (camState.follow && sp > 0.5 && performance.now() - camState.manualAt > FOLLOW.pauseMs) {
      camState.yaw = followYaw(camState.yaw, Math.atan2(v.x, v.z), sp / MOVE.run, dt)
    }

    if (!model.current) return
    // saat bercakap kamera menyorot pasien: sembunyikan pemain agar tidak menghalangi
    const fpv = camState.fpv && !camState.shot
    model.current.visible = !dialogStore.getState().open && (!!camState.shot || fpv || camState.arm > HIDE_ARM)
    // FPV: kepala disembunyikan (kamera di dalamnya); badan, tangan & kaki tetap terlihat berayun
    const head = model.current.getObjectByName('head')
    if (head) head.visible = !fpv
    squash.current = Math.max(0, squash.current - dt * 4)
    const q = Math.sin(squash.current * Math.PI) * squash.current // turun lalu memantul balik
    model.current.scale.set(1 + q * 0.25, 1 - q * 0.35, 1 + q * 0.25)
    if (frozen) model.current.rotation.y = 0 // menu: menghadap kamera (+Z)
    // TPV: menghadap arah gerak nyata; FPV: selalu menghadap arah pandang (maju = -armDir)
    if (fpv || Math.hypot(v.x, v.z) > 0.3) {
      const target = fpv ? camState.yaw + Math.PI : Math.atan2(v.x, v.z)
      let diff = target - model.current.rotation.y
      diff = Math.atan2(Math.sin(diff), Math.cos(diff))
      model.current.rotation.y += diff * Math.min(1, dt * TURN)
    }
  })

  return (
    <RigidBody ref={bodyRef} type="kinematicPosition" colliders={false} position={start} enabledRotations={[false, false, false]}>
      <CapsuleCollider args={[HALF, RADIUS]} />
      {/* kaki di dasar kapsul */}
      <group ref={model} position={[0, -(HALF + RADIUS), 0]}>
        <Suspense fallback={null}><CharacterModel textureUrl={textureUrl} gait={gait} /></Suspense>
      </group>
      <FpvArm model={model} gait={gait} />
    </RigidBody>
  )
}

/** Tangan kanan FPV ala game blok: salinan lengan karakter (skin sama) menempel di pojok kanan bawah kamera,
 *  bergoyang mengikuti langkah. Digambar di atas dunia agar tidak menembus dinding. */
function FpvArm({ model, gait }: { model: RefObject<Group | null>; gait: RefObject<Gait> }) {
  const camera = useThree((s) => s.camera)
  const scene = useThree((s) => s.scene)
  const g = useRef<Group>(null)
  const arm = useRef<Mesh | null>(null)
  const phase = useRef(0), amp = useRef(0)
  useFrame((_, dt) => {
    const group = g.current
    if (!group) return
    if (!arm.current) {
      const src = model.current?.getObjectByName('arm-right') as Mesh | undefined
      if (!src || !(src.material as Material & { map?: unknown }).map) return // tunggu skin terpasang
      const m = src.clone()
      m.material = (src.material as Material).clone()
      m.material.depthTest = false
      m.renderOrder = 999
      m.castShadow = false
      m.position.set(0, 0, 0)
      m.scale.setScalar(0.6)
      arm.current = m
      group.add(m)
    }
    const on = camState.fpv && !camState.shot && !dialogStore.getState().open
    group.visible = on
    if (!on) return
    group.position.copy(camera.position)
    group.quaternion.copy(camera.quaternion)
    // goyangan langkah: fase maju sesuai kecepatan klip, amplitudo halus naik/turun
    const moving = gait.current.motion !== 'idle'
    amp.current += ((moving ? (gait.current.motion === 'run' ? 1 : 0.6) : 0) - amp.current) * Math.min(1, dt * 8)
    phase.current += dt * (gait.current.motion === 'run' ? 13 : 9) * gait.current.rate
    const a = amp.current, m = arm.current
    // geometri lengan: x -0,4..0, y -1..0,1 (menggantung dari bahu); rotasi +X mengarahkannya ke depan (-Z)
    m.position.set(0.58 + Math.cos(phase.current) * 0.03 * a, -0.4 + Math.abs(Math.sin(phase.current)) * 0.05 * a, -0.45)
    m.rotation.set(1.8 + Math.sin(phase.current) * 0.15 * a, 0.1, 0)
  })
  // portal ke akar scene: posisi dunia = posisi kamera, bukan relatif ke badan karakter
  return createPortal(<group ref={g} />, scene)
}
