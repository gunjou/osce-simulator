import { useEffect, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useKeyboardControls } from '@react-three/drei'
import { useRapier, type RapierRigidBody } from '@react-three/rapier'
import type { Control } from './controls'
import { Vector3 } from 'three'
import { WALL_H } from '../world/layout'
import { settingsStore } from '../state/settings'
import { CAM, armDir, camState, clamp, clampPitch, markManualCam, nextArm } from './rig'

const FOCUS_Y = 0.55 // di atas pusat kapsul ≈ tinggi bahu
const EYE_Y = 0.62, EYE_FWD = 0.12 // FPV: tinggi mata ≈ 1,42 m dari lantai
// plafon tanpa collider: fokus dibatasi setinggi bahu berdiri, jadi saat karakter dijatuhkan kamera tetap di bawah plafon
const MAX_FOCUS_Y = WALL_H - 1.9
const SENS = 0.005 // rad per piksel geser
const KEY_YAW = 2.2, KEY_PITCH = 1.2 // rad/s saat tombol panah ditahan

export function ThirdPersonCamera({ target }: { target: RefObject<RapierRigidBody | null> }) {
  const { camera, gl } = useThree()
  const { world, rapier } = useRapier()
  const focus = useRef(new Vector3())
  const blend = useRef(0) // 0 = TPV, 1 = shot interaksi
  const tmp = useRef({ pos: new Vector3(), look: new Vector3(), shotPos: new Vector3(), shotLook: new Vector3() })
  const [, getKeys] = useKeyboardControls<Control>()

  // tahan klik + geser (mouse/touchpad) untuk memutar kamera; tanpa pointer lock
  useEffect(() => {
    const el = gl.domElement
    let last: { id: number; x: number; y: number } | null = null
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return // sentuhan ditangani TouchControls
      last = { id: e.pointerId, x: e.clientX, y: e.clientY }
      el.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!last || last.id !== e.pointerId) return
      const k = SENS * settingsStore.getState().sensitivitas
      camState.yaw -= (e.clientX - last.x) * k
      markManualCam()
      camState.pitch = clampPitch(camState.pitch + (e.clientY - last.y) * k)
      last = { id: e.pointerId, x: e.clientX, y: e.clientY }
    }
    const up = () => { last = null }
    const wheel = (e: WheelEvent) => {
      if (camState.fpv) return camState.dist = clamp(camState.dist + e.deltaY * 0.003, CAM.minDist, CAM.maxDist) }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: true })
    return () => {
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('wheel', wheel)
    }
  }, [gl])

  useFrame((_, dt) => {
    const body = target.current
    if (!body) return
    const k = getKeys()
    if (k.camLeft || k.camRight || k.camUp || k.camDown) markManualCam()
    const sens = settingsStore.getState().sensitivitas
    camState.yaw += (+k.camLeft - +k.camRight) * KEY_YAW * sens * dt
    // FPV: W = mendongak (pitch turun), kebalikan TPV yang menaikkan kamera
    camState.pitch = clampPitch(camState.pitch + (+k.camUp - +k.camDown) * (camState.fpv ? -1 : 1) * KEY_PITCH * sens * dt)
    const p = body.translation()
    focus.current.lerp({ x: p.x, y: Math.min(p.y + FOCUS_Y, MAX_FOCUS_Y), z: p.z } as Vector3, Math.min(1, dt * 15))
    const [ax, ay, az] = armDir(camState.yaw, camState.pitch)
    const f = focus.current
    // spring arm: raycast dari bahu ke arah kamera, abaikan tubuh player
    const hit = world.castRay(new rapier.Ray(f, { x: ax, y: ay, z: az }), camState.dist, true, undefined, undefined, undefined, body)
    camState.arm = nextArm(camState.arm, camState.dist, hit ? hit.timeOfImpact : null, dt)
    const t = tmp.current
    if (camState.fpv) {
      // mata karakter; melihat berlawanan arah lengan kamera (yaw/pitch sama dengan TPV)
      // sedikit di depan wajah agar tangan & badan tidak terpotong bidang dekat kamera
      const fx = -Math.sin(camState.yaw) * EYE_FWD, fz = -Math.cos(camState.yaw) * EYE_FWD
      t.pos.set(p.x + fx, p.y + EYE_Y, p.z + fz)
      t.look.set(t.pos.x - ax, t.pos.y - ay, t.pos.z - az)
    } else {
      t.pos.set(f.x + ax * camState.arm, f.y + ay * camState.arm, f.z + az * camState.arm)
      t.look.copy(f)
    }
    // transisi halus ke/dari kamera interaksi
    const shot = camState.shot
    blend.current += ((shot ? 1 : 0) - blend.current) * Math.min(1, dt * 4)
    if (shot) { t.shotPos.set(...shot.pos); t.shotLook.set(...shot.look) }
    const b = blend.current * blend.current * (3 - 2 * blend.current) // smoothstep
    camera.position.copy(t.pos).lerp(t.shotPos, b)
    camera.lookAt(t.look.lerp(t.shotLook, b))
  })

  return null
}
