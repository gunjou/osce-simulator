import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { useAnimations, useGLTF } from '@react-three/drei'
import type { Group } from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'

export type Motion = 'idle' | 'walk' | 'run'
export type Body = 'male' | 'female'

// Nama klip dari Quaternius Universal Animation Library (lihat public/models/README.md)
const CLIP: Record<Motion, string> = { idle: 'Idle_Loop', walk: 'Walk_Loop', run: 'Jog_Fwd_Loop' }
const url = (body: Body) => `/models/char_${body}.glb`
const ANIMS = '/models/anims.glb'

/** Karakter ber-rig + animasi. Semua item berbagi skeleton yang sama (rig Quaternius UE-style). */
export function CharacterModel({ body, motion }: { body: Body; motion: RefObject<Motion> }) {
  const { scene } = useGLTF(url(body))
  const { animations } = useGLTF(ANIMS)
  const model = useMemo(() => clone(scene), [scene]) // clone: skeleton per instance
  const root = useRef<Group>(null)
  const { actions } = useAnimations(animations, root)
  const current = useRef<Motion | null>(null)

  useEffect(() => {
    model.traverse((o) => { o.castShadow = true })
  }, [model])

  useFrame(() => {
    const next = motion.current
    if (next === current.current) return
    const from = current.current && actions[CLIP[current.current]]
    const to = actions[CLIP[next]]
    to?.reset().fadeIn(0.2).play()
    from?.fadeOut(0.2)
    current.current = next
  })

  return <group ref={root}><primitive object={model} /></group>
}

useGLTF.preload(ANIMS)
