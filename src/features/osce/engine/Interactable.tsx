import { useEffect, useId } from 'react'
import { useFrame } from '@react-three/fiber'
import { active, interactables, nearest, playerPos, type Interactable as Item } from './interaction'
import { promptStore } from './prompt'

/** Daftarkan objek interaktif. Tidak merender apa pun. */
export function Interactable(props: Item) {
  const id = useId()
  const { x, z, r, label, enabled, act } = props
  useEffect(() => {
    interactables.set(id, { x, z, r, label, enabled, act })
    return () => { interactables.delete(id) }
  }, [id, x, z, r, label, enabled, act])
  return null
}

/** Pilih objek terdekat tiap frame; perbarui teks prompt hanya bila berubah. */
export function InteractionManager() {
  useFrame(() => {
    const id = nearest(playerPos.x, playerPos.z, interactables)
    active.id = id
    const label = id ? interactables.get(id)!.label : null
    if (promptStore.getState().label !== label) promptStore.setState({ label })
  })
  return null
}
