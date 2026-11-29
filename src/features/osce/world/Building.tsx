import { useMemo } from 'react'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { Door } from './Door'
import { Assessor, Patient, Workbench } from './Patient'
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

/** Benda kecil tanpa collider (di atas meja/rak). */
function Item({ p, s, color, round }: { p: [number, number, number]; s: [number, number, number]; color: string; round?: boolean }) {
  return (
    <mesh castShadow position={p}>
      {round ? <cylinderGeometry args={[s[0] / 2, s[0] / 2, s[1], 16]} /> : <boxGeometry args={s} />}
      <meshStandardMaterial color={color} roughness={0.6} />
    </mesh>
  )
}

/** Rak dinding berisi deret kotak (bahan/obat). side = sisi dinding (-1 kiri, 1 kanan), berdiri sepanjang z. */
function WallShelf({ side, z, len, color = PALETTE.shelf, stock = PALETTE.stock }: { side: -1 | 1; z: number; len: number; color?: string; stock?: string }) {
  const x = side * (ROOM.w / 2 - 0.35)
  const n = Math.floor(len / 0.6)
  return (
    <>
      <Solid b={{ p: [x, 1, z], s: [0.5, 2, len] }} color={color} />
      {[0.7, 1.35].flatMap((y) => Array.from({ length: n }, (_, k) => (
        <Item key={`${y}${k}`} p={[x - side * 0.3, y, z - len / 2 + 0.3 + k * 0.6]} s={[0.12, 0.25, 0.3]} color={stock} />
      )))}
    </>
  )
}

/** Racik: meja racik (timbangan, mortir & stamper, kertas puyer, botol bahan) + rak bahan + wastafel. */
function RacikRoom() {
  return (
    <>
      <Solid b={{ p: [-0.6, 0.45, -5.6], s: [3.2, 0.9, 1.1] }} color={PALETTE.bench} />
      <Item p={[-1.6, 0.98, -5.7]} s={[0.45, 0.16, 0.35]} color={PALETTE.steel} />
      <Item p={[-1.6, 1.1, -5.7]} s={[0.3, 0.02, 0.3]} color={PALETTE.steel} round />
      <Item p={[-0.6, 1.0, -5.6]} s={[0.36, 0.2, 0]} color={PALETTE.white} round />
      <Item p={[-0.5, 1.12, -5.6]} s={[0.06, 0.3, 0]} color={PALETTE.white} round />
      <Item p={[0.4, 0.91, -5.4]} s={[0.6, 0.01, 0.4]} color={PALETTE.white} />
      {[-0.3, 0, 0.3].map((dz) => <Item key={dz} p={[0.6, 1.02, -5.8 + dz]} s={[0.12, 0.22, 0]} color={PALETTE.brand} round />)}
      <WallShelf side={-1} z={-4.5} len={3.6} />
      <Solid b={{ p: [2.4, 0.45, -ROOM.d + 0.4], s: [1, 0.9, 0.6] }} color={PALETTE.white} />
      <Item p={[2.4, 0.91, -ROOM.d + 0.4]} s={[0.6, 0.02, 0.4]} color={PALETTE.steel} />
    </>
  )
}

/** Distribusi: meja administrasi (komputer, SP, kartu stok) + rak gudang + lemari khusus narkotika/psikotropika + kulkas obat. */
function DistribusiRoom() {
  return (
    <>
      <Solid b={{ p: [-1.2, 0.45, -5.6], s: [2.4, 0.9, 1] }} color={PALETTE.bench} />
      <Item p={[-1.6, 1.15, -5.9]} s={[0.6, 0.4, 0.05]} color="#1f1a1a" />
      <Item p={[-0.6, 0.91, -5.5]} s={[0.3, 0.01, 0.42]} color={PALETTE.white} />
      <Item p={[-0.2, 0.91, -5.4]} s={[0.2, 0.01, 0.3]} color="#fde68a" />
      <WallShelf side={-1} z={-3.6} len={3} />
      {/* lemari khusus: pintu ganda terkunci, warna gelap */}
      <Solid b={{ p: [-3.2, 0.8, -ROOM.d + 0.4], s: [1.2, 1.6, 0.6] }} color={PALETTE.brandDark} />
      <Item p={[-3.2, 0.9, -ROOM.d + 0.72]} s={[0.12, 0.12, 0.04]} color={PALETTE.accent} />
      <Solid b={{ p: [3.4, 0.9, -2.8], s: [0.7, 1.8, 0.7] }} color={PALETTE.white} />
      <Item p={[3.03, 1.1, -2.6]} s={[0.04, 0.5, 0.06]} color={PALETTE.steel} />
    </>
  )
}

/** Pembuatan: meja lab (alat gelas) + mesin cetak tablet + lemari bahan. */
function PembuatanRoom() {
  return (
    <>
      <Solid b={{ p: [-3.35, 0.45, -4.4], s: [1, 0.9, 4] }} color={PALETTE.bench} />
      {[-5.8, -5.2, -4.6, -4.0, -3.2].map((z, k) => (
        <Item key={z} p={[-3.35, 1.0 + (k % 2) * 0.05, z]} s={[0.16, 0.2 + (k % 2) * 0.1, 0]} color={PALETTE.glass} round />
      ))}
      <Item p={[-3.35, 0.98, -2.8]} s={[0.4, 0.16, 0.35]} color={PALETTE.steel} />
      <Solid b={{ p: [0.6, 0.7, -5.8], s: [1.2, 1.4, 1] }} color={PALETTE.steel} />
      <Item p={[0.6, 1.55, -5.8]} s={[0.4, 0.3, 0]} color={PALETTE.glass} round />
      <WallShelf side={1} z={-3.4} len={2.4} color={PALETTE.white} stock={PALETTE.glass} />
    </>
  )
}

/** Istirahat: deret kursi + meja kecil + dispenser air. */
function IstirahatRoom() {
  return (
    <>
      {[-1.5, 0, 1.5].map((dx) => <Chair key={dx} x={dx} z={-6.8} />)}
      <Solid b={{ p: [0, 0.25, -5.6], s: [2.2, 0.5, 0.7] }} color={PALETTE.shelf} />
      <Solid b={{ p: [3.4, 0.6, -3], s: [0.5, 1.2, 0.5] }} color={PALETTE.white} />
      <Item p={[3.4, 1.4, -3]} s={[0.32, 0.4, 0]} color={PALETTE.glass} round />
    </>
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
  const cx = (CORRIDOR.x0 + CORRIDOR.x1) / 2, cw = CORRIDOR.x1 - CORRIDOR.x0, cz = CORRIDOR.z1 / 2
  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[cw / 2 + 4, 0.5, cz + ROOM.d + 4]} position={[cx, -0.5, cz]} />
      </RigidBody>
      <Floor x={cx} z={cz} w={cw} d={CORRIDOR.z1} tint={PALETTE.floor} />
      <Ceiling x={cx} z={cz} w={cw} d={CORRIDOR.z1}
        lamps={STATIONS.slice(0, 5).flatMap((s) => [-2.5, 2.5].map((lz) => [s.x - cx, lz] as [number, number]))} />
      {WALLS.map((b, i) => <Solid key={i} b={b} color={PALETTE.wall} />)}
      {/* isi tiap ruang dalam koordinat lokal (pintu z=0, ruang z<0); baris selatan diputar 180° */}
      {rooms.map((s) => (
        <group key={s.no} position={[s.x, 0, s.z]} rotation-y={s.rot}>
          <Floor x={0} z={-ROOM.d / 2} w={ROOM.w} d={ROOM.d} tint={TINT[s.t]} />
          <Ceiling x={0} z={-ROOM.d / 2} w={ROOM.w} d={ROOM.d} lamps={[[-1.5, 0], [1.5, 0]]} />
          <StationSign i={s.i} x={0} />
          <InstructionSheet i={s.i} x={0} />
          <Jamb x={-DOOR_W / 2} /><Jamb x={DOOR_W / 2} />
          {/* furnitur per template; kursi peserta menghadap meja kerja */}
          {s.t === 'konseling' && <><Chair x={-1} z={-3.5} rot={Math.PI} /><KonselingRoom x={0} /></>}
          {s.t === 'racik' && <><Chair x={-0.6} z={-4.5} rot={Math.PI} /><RacikRoom /></>}
          {s.t === 'distribusi' && <><Chair x={-1.2} z={-4.5} rot={Math.PI} /><DistribusiRoom /></>}
          {s.t === 'pembuatan' && <PembuatanRoom />}
          {s.t === 'istirahat' && <IstirahatRoom />}
          {/* menghadap ke tengah ruang dari sudut belakang kanan; ruang istirahat tanpa asesor */}
          {s.t !== 'istirahat' && <Assessor x={3.2} z={-7.1} rot={-Math.PI / 4} />}
        </group>
      ))}
      {/* pintu & pasien memakai koordinat dunia (body kinematic & titik interaksi) */}
      {rooms.map((s) => <Door key={s.no} i={s.i} />)}
      {rooms.filter((s) => s.t === 'konseling').map((s) => <Patient key={s.no} i={s.i} />)}
      {rooms.map((s) => <Workbench key={s.no} i={s.i} />)}
    </>
  )
}
