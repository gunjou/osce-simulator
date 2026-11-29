import { Suspense, useCallback, useRef } from 'react'
import { CapsuleCollider, RigidBody } from '@react-three/rapier'
import { CharacterModel } from '../character/CharacterModel'
import { tex } from '../character/composeSkin'
import { Interactable } from '../engine/Interactable'
import type { Gait } from '../engine/rig'
import { dialogStore, useDialog } from '../state/dialog'
import { useExam } from '../state/examStore'
import { NPC_POS } from './layout'

/** Pasien NPC station ke-i (template Konseling): berdiri menghadap pintu; [E] "Bicara" saat station berjalan. */
export function Patient({ i }: { i: number }) {
  const st = useExam((s) => s.exam.stations[i])
  const canTalk = useExam((s) => s.phase === 'active' && s.idx === i)
  const talking = useDialog((d) => d.node !== null)
  const gait = useRef<Gait>({ motion: 'idle', rate: 1 })
  const sc = st?.scenario
  const talk = useCallback(() => { if (sc) dialogStore.getState().open(sc) }, [sc])
  if (!sc) return null
  const [x, , z] = NPC_POS
  return (
    <>
      <RigidBody type="fixed" colliders={false} position={[x, 0.8, z]}>
        <CapsuleCollider args={[0.5, 0.3]} />
        <group position={[0, -0.8, 0]}>
          {/* ready=false: pasien tidak menahan layar loading */}
          <Suspense fallback={null}><CharacterModel textureUrl={tex(sc.pasien.avatar)} gait={gait} ready={false} /></Suspense>
        </group>
      </RigidBody>
      <Interactable x={x} z={z} r={2.2} label={`Bicara dengan ${sc.pasien.nama}`} enabled={canTalk && !talking} act={talk} />
    </>
  )
}
