import { Suspense, useCallback, useRef } from 'react'
import { CapsuleCollider, RigidBody } from '@react-three/rapier'
import { CharacterModel } from '../character/CharacterModel'
import { tex } from '../character/composeSkin'
import { Interactable } from '../engine/Interactable'
import type { Gait } from '../engine/rig'
import { dialogStore, useDialog } from '../state/dialog'
import { useExam } from '../state/examStore'
import { BENCH_LOCAL, STATIONS, npcPos, roomPt } from './layout'

/** Pasien NPC station ke-i (template Konseling): berdiri menghadap pintu; [E] "Bicara" saat station berjalan. */
export function Patient({ i }: { i: number }) {
  const st = useExam((s) => s.exam.stations[i])
  const canTalk = useExam((s) => s.phase === 'active' && s.idx === i)
  const talking = useDialog((d) => d.open)
  const gait = useRef<Gait>({ motion: 'idle', rate: 1 })
  const sc = st?.scenario
  const talk = useCallback(() => { if (sc) dialogStore.getState().start(sc) }, [sc])
  if (!sc?.pasien) return null
  const [x, , z] = npcPos(i)
  return (
    <>
      <RigidBody type="fixed" colliders={false} position={[x, 0.8, z]}>
        <CapsuleCollider args={[0.5, 0.3]} />
        <group position={[0, -0.8, 0]} rotation-y={STATIONS[i].rot}>
          {/* ready=false: pasien tidak menahan layar loading */}
          <Suspense fallback={null}><CharacterModel textureUrl={tex(sc.pasien.avatar)} gait={gait} ready={false} /></Suspense>
        </group>
      </RigidBody>
      <Interactable x={x} z={z} r={2.2} label={`Bicara dengan ${sc.pasien.nama}`} enabled={canTalk && !talking} act={talk} />
    </>
  )
}

/** Meja kerja station tanpa pasien (Racik/Distribusi/Pembuatan): [E] membuka menu aksi kasus di meja. */
export function Workbench({ i }: { i: number }) {
  const st = useExam((s) => s.exam.stations[i])
  const canUse = useExam((s) => s.phase === 'active' && s.idx === i)
  const open = useDialog((d) => d.open)
  const sc = st?.scenario
  const use = useCallback(() => { if (sc) dialogStore.getState().start(sc) }, [sc])
  const b = st && BENCH_LOCAL[st.template]
  if (!sc?.meja || !b) return null
  const [x, , z] = roomPt(i, b.lx, 0, b.lz + 1)
  return <Interactable x={x} z={z} r={2} label={`Kerjakan di ${sc.meja.toLowerCase()}`} enabled={canUse && !open} act={use} />
}

/** Asesor diam di sudut ruang station (OSCE asli: mengamati, tidak bicara; penilaian otomatis dari event log). */
export function Assessor({ x, z, rot }: { x: number; z: number; rot: number }) {
  const gait = useRef<Gait>({ motion: 'idle', rate: 1 })
  return (
    <RigidBody type="fixed" colliders={false} position={[x, 0.8, z]}>
      <CapsuleCollider args={[0.5, 0.3]} />
      <group position={[0, -0.8, 0]} rotation-y={rot}>
        <Suspense fallback={null}><CharacterModel textureUrl={tex('i')} gait={gait} ready={false} /></Suspense>
      </group>
    </RigidBody>
  )
}
