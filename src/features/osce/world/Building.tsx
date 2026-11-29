import { useMemo } from 'react'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { Door } from './Door'
import { Assessor, Patient } from './Patient'
import { Chair, InstructionSheet, StationSign } from './Props'
import { PALETTE } from './palette'
import { CORRIDOR, DOOR_H, DOOR_W, ROOM, STATIONS, WALLS, WALL_H, WALL_T, type Box } from './layout'
import { useExam } from '../state/examStore'
import type { Template } from '../data/demoExam'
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

const TINT: Record<Template, string> = {
  konseling: PALETTE.roomKonseling, racik: PALETTE.roomRacik, distribusi: PALETTE.roomDistribusi,
  pembuatan: PALETTE.roomPembuatan, istirahat: PALETTE.roomIstirahat,
}

export function Building() {
  const tpl = useExam((s) => s.exam.stations.map((st) => st.template).join()).split(',') as Template[]
  const rooms = STATIONS.map((s, i) => ({ ...s, i, no: i + 1, t: tpl[i] ?? 'istirahat' }))
  const cx = (CORRIDOR.x0 + CORRIDOR.x1) / 2, cw = CORRIDOR.x1 - CORRIDOR.x0
  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[cw / 2 + 4, 0.5, 20]} position={[cx, -0.5, 0]} />
      </RigidBody>
      {/* lantai lorong + tiap ruang (warna penanda template) */}
      <Floor x={cx} z={CORRIDOR.z1 / 2} w={cw} d={CORRIDOR.z1} tint={PALETTE.floor} />
      {rooms.map((s) => <Floor key={s.no} x={s.x} z={-ROOM.d / 2} w={ROOM.w} d={ROOM.d} tint={TINT[s.t]} />)}
      <Ceiling x={cx} z={CORRIDOR.z1 / 2} w={cw} d={CORRIDOR.z1}
        lamps={STATIONS.flatMap((s) => [s.x - cx - 2, s.x - cx + 2]).map((lx) => [lx, 0] as [number, number])} />
      {rooms.map((s) => <Ceiling key={s.no} x={s.x} z={-ROOM.d / 2} w={ROOM.w} d={ROOM.d} lamps={[[-1.5, 0], [1.5, 0]]} />)}
      {WALLS.map((b, i) => <Solid key={i} b={b} color={PALETTE.wall} />)}
      {rooms.map((s) => <StationSign key={s.no} i={s.i} x={s.x} />)}
      {rooms.map((s) => <InstructionSheet key={s.no} i={s.i} x={s.x} />)}
      {/* kursi: Konseling = kursi pasien di depan konter; istirahat = deret kursi; ruang lain di sudut dekat meja nanti */}
      {rooms.map((s) => s.t === 'konseling' ? <Chair key={s.no} x={s.x - 1} z={-3.5} rot={Math.PI} />
        : s.t === 'istirahat' ? [-1.5, 0, 1.5].map((dx) => <Chair key={`${s.no}${dx}`} x={s.x + dx} z={-6.8} />)
        : <Chair key={s.no} x={s.x + 2.6} z={-5.5} rot={-Math.PI / 2} />)}
      {rooms.map((s) => <Door key={s.no} i={s.i} x={s.x} />)}
      {STATIONS.flatMap((s) => [s.x - DOOR_W / 2, s.x + DOOR_W / 2]).map((jx) => <Jamb key={jx} x={jx} />)}
      {rooms.filter((s) => s.t === 'konseling').map((s) => <KonselingRoom key={s.no} x={s.x} />)}
      {rooms.filter((s) => s.t === 'konseling').map((s) => <Patient key={s.no} i={s.i} />)}
      {/* menghadap ke tengah ruang dari sudut belakang kanan; ruang istirahat tanpa asesor */}
      {rooms.filter((s) => s.t !== 'istirahat').map((s) => <Assessor key={s.no} x={s.x + 3.2} z={-7.1} rot={-Math.PI / 4} />)}
    </>
  )
}
