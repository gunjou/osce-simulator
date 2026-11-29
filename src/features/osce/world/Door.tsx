import { useCallback, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody, type RapierRigidBody } from '@react-three/rapier'
import type { Mesh } from 'three'
import { Interactable } from '../engine/Interactable'
import { playerPos } from '../engine/interaction'
import { examStore, useExam } from '../state/examStore'
import { DOOR_H, DOOR_W } from './layout'

/**
 * Pintu geser station ke-i. Terbuka saat station-nya aktif; setelah selesai tetap terbuka sampai
 * pemain keluar ke lorong, lalu terkunci. Pintu berikutnya bisa di-[E] untuk membaca soal.
 */
export function Door({ i, x }: { i: number; x: number }) {
  const body = useRef<RapierRigidBody>(null)
  const arrow = useRef<Mesh>(null)
  const slide = useRef(0)
  const isNext = useExam((s) => s.phase === 'roam' && s.idx === i)
  const no = useExam((s) => s.exam.stations[i]?.no ?? i + 1)
  const openBrief = useCallback(() => examStore.getState().openBrief(Date.now()), [])

  useFrame(({ clock }, dt) => {
    const s = examStore.getState()
    const inRoom = playerPos.z < 0 && Math.abs(playerPos.x - x) < 4
    const open = (s.phase === 'active' && s.idx === i) || (s.idx > i && inRoom)
    slide.current += ((open ? DOOR_W * 0.95 : 0) - slide.current) * Math.min(1, dt * 4)
    body.current?.setNextKinematicTranslation({ x: x + slide.current, y: DOOR_H / 2, z: 0 })
    if (arrow.current) arrow.current.position.y = 2.2 + Math.sin(clock.elapsedTime * 3) * 0.12
  })

  return (
    <>
      <RigidBody ref={body} type="kinematicPosition" position={[x, DOOR_H / 2, 0]}>
        <mesh castShadow><boxGeometry args={[DOOR_W, DOOR_H, 0.12]} /><meshStandardMaterial color="#64748b" /></mesh>
      </RigidBody>
      {isNext && (
        <mesh ref={arrow} position={[x, 2.2, 0.9]} rotation-x={Math.PI}>
          <coneGeometry args={[0.25, 0.5, 4]} />
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.4} />
        </mesh>
      )}
      <Interactable x={x} z={1.2} r={2} label={`Baca soal station ${no}`} enabled={isNext} act={openBrief} />
    </>
  )
}
