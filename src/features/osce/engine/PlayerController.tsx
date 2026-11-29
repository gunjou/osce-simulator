import { useEffect, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { useKeyboardControls } from '@react-three/drei'
import { CapsuleCollider, RigidBody, useRapier, type RapierRigidBody } from '@react-three/rapier'
import type { Group } from 'three'
import type { KinematicCharacterController } from '@dimforge/rapier3d-compat'
import { touchInput, type Control } from './controls'
import { camState, clamp, moveDir } from './rig'
import { Suspense } from 'react'
import { CharacterModel, type Motion } from '../character/CharacterModel'

const WALK = 2.2, RUN = 4.5, GRAVITY = 20, TURN = 12
const RADIUS = 0.3, HALF = 0.5 // kapsul tinggi total 1.6 m (sama dengan model)

export function PlayerController({ bodyRef, skin = 'apoteker', start = [0, 1, 0] }: { bodyRef: RefObject<RapierRigidBody | null>; skin?: string; start?: [number, number, number] }) {
  const motion = useRef<Motion>('idle')
  const { world } = useRapier()
  const ctrl = useRef<KinematicCharacterController | null>(null)
  const model = useRef<Group>(null)
  const vy = useRef(0)
  const [, getKeys] = useKeyboardControls<Control>()

  useEffect(() => {
    const c = world.createCharacterController(0.02)
    c.enableAutostep(0.3, 0.2, true)
    c.enableSnapToGround(0.3)
    c.setSlideEnabled(true)
    ctrl.current = c
    return () => { world.removeCharacterController(c); ctrl.current = null }
  }, [world])

  useFrame((_, rawDt) => {
    const body = bodyRef.current, c = ctrl.current
    if (!body || !c) return
    const dt = Math.min(rawDt, 0.05)
    const k = getKeys()
    const fwd = clamp(+k.forward - +k.back + touchInput.y, -1, 1)
    const side = clamp(+k.right - +k.left + touchInput.x, -1, 1)
    const [dx, dz] = moveDir(fwd, side, camState.yaw)
    // joystick ditekan penuh = lari, seperti Shift
    const running = k.run || Math.hypot(touchInput.x, touchInput.y) > 0.9
    const speed = running ? RUN : WALK
    motion.current = dx || dz ? (running ? 'run' : 'walk') : 'idle'
    vy.current -= GRAVITY * dt

    const collider = body.collider(0)
    c.computeColliderMovement(collider, { x: dx * speed * dt, y: vy.current * dt, z: dz * speed * dt })
    if (c.computedGrounded()) vy.current = 0
    const m = c.computedMovement(), p = body.translation()
    body.setNextKinematicTranslation({ x: p.x + m.x, y: p.y + m.y, z: p.z + m.z })

    // karakter menghadap arah gerak
    if (model.current && (dx || dz)) {
      const target = Math.atan2(dx, dz)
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
        <Suspense fallback={null}><CharacterModel skin={skin} motion={motion} /></Suspense>
      </group>
    </RigidBody>
  )
}
