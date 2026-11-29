// Matematika kamera/gerak murni (tanpa three/rapier) supaya bisa dicek dengan node.

export const CAM = { minPitch: -0.3, maxPitch: 1.1, minDist: 1.5, maxDist: 6, wallMargin: 0.2, minArm: 0.4 }

/** Status kamera bersama: diubah input mouse/touch, dibaca kamera & player tiap frame. */
export const camState = { yaw: 0, pitch: 0.35, dist: 4, arm: 4 }

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** Offset kamera dari titik fokus (satuan vektor) untuk yaw/pitch. */
export function armDir(yaw: number, pitch: number): [number, number, number] {
  const c = Math.cos(pitch)
  return [Math.sin(yaw) * c, Math.sin(pitch), Math.cos(yaw) * c]
}

/** Arah gerak dunia (XZ, ternormalisasi) dari input relatif kamera. forward/right ∈ [-1,1]. */
export function moveDir(forward: number, right: number, yaw: number): [number, number] {
  const len = Math.hypot(forward, right)
  if (len === 0) return [0, 0]
  const f = forward / len, r = right / len
  // maju = menjauhi kamera = -armDir; kanan = tegak lurus
  const x = -Math.sin(yaw) * f + Math.cos(yaw) * r
  const z = -Math.cos(yaw) * f - Math.sin(yaw) * r
  return [x, z]
}

/** Panjang lengan kamera berikutnya: langsung memendek saat terhalang, memanjang halus saat bebas. */
export function nextArm(current: number, desired: number, hitToi: number | null, dt: number): number {
  const limit = hitToi === null ? desired : Math.max(CAM.minArm, hitToi - CAM.wallMargin)
  const target = Math.min(desired, limit)
  if (target < current) return target
  return current + (target - current) * Math.min(1, dt * 6)
}

// --- Gaya jalan ---
export const MOVE = { walk: 2.8, run: 5.2, accel: 10, decel: 14 }
/** Kecepatan alami klip Kenney (m/s) pada skala 0,8: ayunan kaki ±60°/±90°, kaki 0,8 m, siklus 0,667/0,5 s. */
export const CLIP_SPEED = { walk: 4.2, run: 6.4 }

export type Motion = 'idle' | 'walk' | 'run'
export type Gait = { motion: Motion; rate: number }

/** Mendekatkan nilai ke target secara eksponensial (halus & stabil terhadap dt). */
export const approach = (v: number, target: number, rate: number, dt: number) => v + (target - v) * (1 - Math.exp(-rate * dt))

/** Pilih klip & kecepatan putarnya dari kecepatan horizontal nyata, supaya kaki tidak meluncur. */
export function gaitFor(speed: number): Gait {
  if (speed < 0.3) return { motion: 'idle', rate: 1 }
  const motion: Motion = speed < (MOVE.walk + MOVE.run) / 2 ? 'walk' : 'run'
  return { motion, rate: clamp(speed / CLIP_SPEED[motion], 0.4, 1.5) }
}
