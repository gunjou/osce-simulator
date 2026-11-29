import { useCallback, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody, type RapierRigidBody } from '@react-three/rapier'
import type { Mesh } from 'three'
import { Interactable } from '../engine/Interactable'
import { playerPos } from '../engine/interaction'
import { examStore, useExam } from '../state/examStore'
import { DOOR_H, DOOR_W, STATIONS, roomPt } from './layout'
import { PALETTE } from './palette'

/**
 * Pintu geser station ke-i. Terbuka saat station-nya aktif; setelah selesai tetap terbuka sampai
 * pemain menjauh dari ambang pintu, lalu terkunci. Pintu berikutnya bisa di-[E] untuk membaca soal.
 */
export function Door({ i }: { i: number }) {
  const { x, z, d, rot } = STATIONS[i]
  const body = useRef<RapierRigidBody>(null)
  const arrow = useRef<Mesh>(null)
  const slide = useRef(0)
  const solid = useRef(true)
  const isNext = useExam((s) => s.phase === 'roam' && s.idx === i)
  const no = useExam((s) => s.exam.stations[i]?.no ?? i + 1)
  const openBrief = useCallback(() => examStore.getState().openBrief(Date.now()), [])

  useFrame(({ clock }, dt) => {
    const s = examStore.getState()
    // jangan tutup selama pemain di ruang atau masih di ambang pintu (pintu kinematic akan menjepit karakter)
    const nearDoorway = (playerPos.z - z) * d < 1.5 && Math.abs(playerPos.x - x) < 4
    const open = (s.phase === 'active' && s.idx === i) || (s.idx > i && nearDoorway)
    slide.current += ((open ? DOOR_W * 0.95 : 0) - slide.current) * Math.min(1, dt * 4)
    body.current?.setNextKinematicTranslation({ x: x + d * slide.current, y: DOOR_H / 2, z })
    // panel terbuka bersembunyi di dalam dinding; collider-nya yang tumpang tindih dengan dinding
    // membuat karakter macet saat menyusuri dinding -> hanya padat saat (hampir) tertutup
    const shouldBeSolid = slide.current < 0.3
    // nonaktifkan collider saja; body tetap bergerak agar panel tidak membeku setengah terbuka
    if (body.current && shouldBeSolid !== solid.current) { body.current.collider(0)?.setEnabled(shouldBeSolid); solid.current = shouldBeSolid }
    if (arrow.current) arrow.current.position.y = 2.2 + Math.sin(clock.elapsedTime * 3) * 0.12
  })

  return (
    <>
      <RigidBody ref={body} type="kinematicPosition" position={[x, DOOR_H / 2, z]} rotation={[0, rot, 0]}>
        <mesh castShadow><boxGeometry args={[DOOR_W, DOOR_H, 0.12]} /><meshStandardMaterial color={PALETTE.door} /></mesh>
      </RigidBody>
      {isNext && (
        <mesh ref={arrow} position={roomPt(i, 0, 2.2, 0.9)} rotation-x={Math.PI}>
          <coneGeometry args={[0.25, 0.5, 4]} />
          <meshStandardMaterial color={PALETTE.accent} emissive={PALETTE.accent} emissiveIntensity={0.4} />
        </mesh>
      )}
      <Interactable x={x} z={z + d * 1.2} r={2} label={`Baca soal station ${no}`} enabled={isNext} act={openBrief} />
    </>
  )
}
