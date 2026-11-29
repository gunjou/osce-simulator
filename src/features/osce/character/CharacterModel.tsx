import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { useAnimations, useGLTF, useTexture } from '@react-three/drei'
import { NearestFilter, RepeatWrapping, SRGBColorSpace, type Group, type Mesh, type MeshStandardMaterial } from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'

import type { Gait, Motion } from '../engine/rig'
import { readyStore } from '../engine/ready'

// Kenney Blocky Characters (CC0): 1 model + animasi; tampilan = tekstur atlas (lihat public/models/README.md)
const MODEL = '/models/blocky/character.glb'
const CLIP: Record<Motion, string> = { idle: 'idle', walk: 'walk', run: 'sprint' }

/** Karakter blocky. `textureUrl` = atlas skin (hasil composeSkin, atau file tekstur). `ready` = tandai adegan siap. */
export function CharacterModel({ textureUrl, gait, ready = true }: { textureUrl: string; gait: RefObject<Gait>; ready?: boolean }) {
  const { scene, animations } = useGLTF(MODEL)
  const raw = useTexture(textureUrl)
  const map = useMemo(() => {
    const t = raw.clone()
    t.flipY = false // konvensi UV glTF
    t.wrapS = t.wrapT = RepeatWrapping // UV Kenney di rentang 1..2
    t.colorSpace = SRGBColorSpace
    t.magFilter = NearestFilter // piksel tegas ala blocky
    return t
  }, [raw])
  const model = useMemo(() => clone(scene), [scene])
  const root = useRef<Group>(null)
  const { actions } = useAnimations(animations, root)
  const current = useRef<Motion | null>(null)

  useEffect(() => {
    model.traverse((o) => {
      const m = o as Mesh
      if (!m.isMesh) return
      m.castShadow = true
      const mat = (m.material as MeshStandardMaterial).clone()
      mat.map = map
      m.material = mat
    })
  }, [model, map])

  // karakter tampil = adegan siap; dilepas (keluar route) = belum siap. Diatur di sini, bukan di OscePlay,
  // karena StrictMode mensimulasikan unmount OscePlay setelah karakter (reconciler R3F) sudah mount.
  useEffect(() => {
    if (!ready) return
    readyStore.setState({ ready: true })
    return () => readyStore.setState({ ready: false })
  }, [ready])

  useFrame(() => {
    const { motion: next, rate } = gait.current
    const act = actions[CLIP[next]]
    act?.setEffectiveTimeScale(rate) // sinkron langkah kaki dengan kecepatan
    if (next === current.current) return
    const from = current.current && actions[CLIP[current.current]]
    act?.reset().fadeIn(0.2).play()
    from?.fadeOut(0.2)
    current.current = next
  })

  // model asli tinggi 2 m -> 1,6 m (kepala/bahu blocky lebar, jadi dibuat lebih pendek)
  return <group ref={root} scale={0.8}><primitive object={model} /></group>
}

useGLTF.preload(MODEL)
