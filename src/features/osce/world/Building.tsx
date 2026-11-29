import { useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { Door } from './Door'
import { PALETTE } from './palette'
import { CORRIDOR, DOOR_H, DOOR_W, ROOM, STATIONS, WALLS, WALL_H, WALL_T, type Box } from './layout'
import { floorTexture, wallTexture } from './textures'

// Kotak biasa. (RoundCuboid sempat dicoba untuk membulatkan sudut kusen, tapi membuat character
// controller tidak bisa menjauh dari dinding; sudut ditangani fallback arah di PlayerController.)
function Solid({ b, color }: { b: Box; color: string }) {
  // dinding setinggi penuh memakai tekstur dua warna (dipetakan ke tinggi); ambang pintu polos
  const full = Math.abs(b.s[1] - WALL_H) < 1e-6
  return (
    <RigidBody type="fixed" position={b.p}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={b.s} />
        {full ? <meshStandardMaterial map={wallTexture()} roughness={0.9} /> : <meshStandardMaterial color={color} roughness={0.9} />}
      </mesh>
    </RigidBody>
  )
}

/** Lantai bertekstur ubin. */
function Floor({ x, z, w, d, tint }: { x: number; z: number; w: number; d: number; tint: string }) {
  const map = useMemo(() => floorTexture(tint, w, d), [tint, w, d])
  return (
    <mesh receiveShadow rotation-x={-Math.PI / 2} position={[x, 0.001, z]}>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial map={map} roughness={0.55} />
    </mesh>
  )
}

/** Plafon (hanya terlihat dari bawah; kamera dari atas tembus) + lampu panel menyala. */
function Ceiling({ x, z, w, d, lamps }: { x: number; z: number; w: number; d: number; lamps: [number, number][] }) {
  return (
    <group position={[x, WALL_H - 0.001, z]}>
      <mesh rotation-x={Math.PI / 2}><planeGeometry args={[w, d]} /><meshStandardMaterial color={PALETTE.ceiling} /></mesh>
      {lamps.map(([lx, lz]) => (
        <mesh key={`${lx},${lz}`} position={[lx, -0.02, lz]} rotation-x={Math.PI / 2}>
          <planeGeometry args={[1.2, 0.6]} />
          <meshStandardMaterial color={PALETTE.lamp} emissive={PALETTE.lamp} emissiveIntensity={1.2} />
        </mesh>
      ))}
    </group>
  )
}

/** Papan nomor station di atas pintu (canvas 2D, tanpa font eksternal). */
function Sign({ no, nama, x }: { no: number; nama: string; x: number }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128
    const g = c.getContext('2d')!
    g.fillStyle = PALETTE.brand; g.fillRect(0, 0, 512, 128)
    g.fillStyle = PALETTE.accent; g.fillRect(0, 116, 512, 12) // garis aksen kuning
    g.fillStyle = '#fff'; g.font = "800 60px 'Plus Jakarta Sans Variable', system-ui, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.fillText(`${no} · ${nama}`, 256, 68)
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace
    return t
  }, [no, nama])
  return (
    <mesh position={[x, DOOR_H + 0.4, 0.12]}>
      <planeGeometry args={[2.4, 0.6]} />
      <meshBasicMaterial map={map} />
    </mesh>
  )
}

/** List kusen pintu (visual saja). */
function Jamb({ x }: { x: number }) {
  const r = WALL_T / 2
  return (
    <mesh castShadow position={[x, DOOR_H / 2, 0]}>
      <cylinderGeometry args={[r, r, DOOR_H, 12]} />
      <meshStandardMaterial color={PALETTE.trim} />
    </mesh>
  )
}

/** Furnitur ruang Konseling (station 1): konter pelayanan + rak obat. Celah di kanan konter untuk lewat. */
function KonselingRoom({ x }: { x: number }) {
  return (
    <>
      <Solid b={{ p: [x - 1, 0.5, -4.5], s: [4.4, 1, 0.7] }} color={PALETTE.counter} />
      <Solid b={{ p: [x, 1, -ROOM.d + 0.35], s: [5, 2, 0.5] }} color={PALETTE.shelf} />
      {[-2, -1, 0, 1, 2].map((dx) => (
        <mesh key={dx} position={[x + dx, 1.3, -ROOM.d + 0.65]}><boxGeometry args={[0.3, 0.25, 0.15]} /><meshStandardMaterial color={PALETTE.stock} /></mesh>
      ))}
    </>
  )
}

export function Building() {
  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[20, 0.5, 20]} position={[0, -0.5, 0]} />
      </RigidBody>
      {/* lantai lorong + tiap ruang (warna penanda template) */}
      <Floor x={0} z={CORRIDOR.z1 / 2} w={CORRIDOR.x1 - CORRIDOR.x0} d={CORRIDOR.z1} tint={PALETTE.floor} />
      {STATIONS.map((s) => <Floor key={s.no} x={s.x} z={-ROOM.d / 2} w={ROOM.w} d={ROOM.d} tint={s.warna} />)}
      <Ceiling x={0} z={CORRIDOR.z1 / 2} w={CORRIDOR.x1 - CORRIDOR.x0} d={CORRIDOR.z1}
        lamps={[-10, -6, -2, 2, 6, 10].map((lx) => [lx, 0] as [number, number])} />
      {STATIONS.map((s) => <Ceiling key={s.no} x={s.x} z={-ROOM.d / 2} w={ROOM.w} d={ROOM.d} lamps={[[-1.5, 0], [1.5, 0]]} />)}
      {WALLS.map((b, i) => <Solid key={i} b={b} color={PALETTE.wall} />)}
      {STATIONS.map((s) => <Sign key={s.no} {...s} />)}
      {STATIONS.map((s, i) => <Door key={s.no} i={i} x={s.x} />)}
      {STATIONS.flatMap((s) => [s.x - DOOR_W / 2, s.x + DOOR_W / 2]).map((jx) => <Jamb key={jx} x={jx} />)}
      <KonselingRoom x={STATIONS[0].x} />
    </>
  )
}
