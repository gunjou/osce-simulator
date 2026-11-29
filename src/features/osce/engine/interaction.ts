// Registri objek interaktif (murni). Komponen <Interactable> mendaftar; manajer memilih yang terdekat tiap frame.

export type Interactable = { x: number; z: number; r: number; label: string; enabled: boolean; act: () => void }

export const playerPos = { x: 0, z: 0 } // ditulis PlayerController tiap frame
export const interactables = new Map<string, Interactable>()
export const active = { id: null as string | null }

/** Objek aktif terdekat dalam radiusnya, atau null. */
export function nearest(px: number, pz: number, items: Map<string, Interactable>): string | null {
  let best: string | null = null, bestD = Infinity
  for (const [id, it] of items) {
    if (!it.enabled) continue
    const d = Math.hypot(it.x - px, it.z - pz)
    if (d <= it.r && d < bestD) { best = id; bestD = d }
  }
  return best
}

/** Jalankan interaksi objek aktif (tombol E / tombol Interaksi HP). */
export const interact = () => { if (active.id) interactables.get(active.id)?.act() }

// dev saja: posisi pemain bisa dibaca dari console/tes browser (window.__osce.playerPos)
if (import.meta.env?.DEV) { const w = window as unknown as { __osce?: object }; w.__osce = { ...w.__osce, playerPos } }
