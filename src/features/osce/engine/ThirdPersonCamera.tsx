import { useEffect, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useRapier, type RapierRigidBody } from '@react-three/rapier'
import { Vector3 } from 'three'
import { CAM, armDir, camState, clamp, nextArm } from './rig'

const FOCUS_Y = 0.55 // di atas pusat kapsul ≈ tinggi bahu
const SENS = 0.0025

export function ThirdPersonCamera({ target }: { target: RefObject<RapierRigidBody | null> }) {
  const { camera, gl } = useThree()
  const { world, rapier } = useRapier()
  const focus = useRef(new Vector3())

  useEffect(() => {
    const el = gl.domElement
    const lock = () => el.requestPointerLock?.()
    const move = (e: MouseEvent) => {
      if (document.pointerLockElement !== el) return
      camState.yaw -= e.movementX * SENS
      camState.pitch = clamp(camState.pitch + e.movementY * SENS, CAM.minPitch, CAM.maxPitch)
    }
    const wheel = (e: WheelEvent) => { camState.dist = clamp(camState.dist + e.deltaY * 0.003, CAM.minDist, CAM.maxDist) }
    el.addEventListener('click', lock)
    document.addEventListener('mousemove', move)
    el.addEventListener('wheel', wheel, { passive: true })
    return () => { el.removeEventListener('click', lock); document.removeEventListener('mousemove', move); el.removeEventListener('wheel', wheel) }
  }, [gl])

  useFrame((_, dt) => {
    const body = target.current
    if (!body) return
    const p = body.translation()
    focus.current.lerp({ x: p.x, y: p.y + FOCUS_Y, z: p.z } as Vector3, Math.min(1, dt * 15))
    const [ax, ay, az] = armDir(camState.yaw, camState.pitch)
    const f = focus.current
    // spring arm: raycast dari bahu ke arah kamera, abaikan tubuh player
    const hit = world.castRay(new rapier.Ray(f, { x: ax, y: ay, z: az }), camState.dist, true, undefined, undefined, undefined, body)
    camState.arm = nextArm(camState.arm, camState.dist, hit ? hit.timeOfImpact : null, dt)
    camera.position.set(f.x + ax * camState.arm, f.y + ay * camState.arm, f.z + az * camState.arm)
    camera.lookAt(f)
  })

  return null
}
