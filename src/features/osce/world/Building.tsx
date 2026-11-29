import { useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { DOOR_H, ROOM, STATIONS, WALLS, type Box } from './layout'

function Solid({ b, color }: { b: Box; color: string }) {
  return (
    <RigidBody type="fixed" position={b.p}>
      <mesh castShadow receiveShadow><boxGeometry args={b.s} /><meshStandardMaterial color={color} /></mesh>
    </RigidBody>
  )
}

/** Papan nomor station di atas pintu (canvas 2D, tanpa font eksternal). */
function Sign({ no, nama, x }: { no: number; nama: string; x: number }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128
    const g = c.getContext('2d')!
    g.fillStyle = '#0f766e'; g.fillRect(0, 0, 512, 128)
    g.fillStyle = '#fff'; g.font = 'bold 64px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.fillText(`${no} · ${nama}`, 256, 68)
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace
    return t
  }, [no, nama])
  return (
    <mesh position={[x, DOOR_H + 0.4, 0.12]}>
      <planeGeometry args={[1.8, 0.45]} />
      <meshBasicMaterial map={map} />
    </mesh>
  )
}

/** Furnitur ruang Konseling (station 1): konter pelayanan + rak obat. Celah di kanan konter untuk lewat. */
function KonselingRoom({ x }: { x: number }) {
  return (
    <>
      <Solid b={{ p: [x - 0.9, 0.5, -3.6], s: [3.4, 1, 0.6] }} color="#0e7490" />
      <Solid b={{ p: [x, 1, -ROOM.d + 0.35], s: [4, 2, 0.5] }} color="#a16207" />
      {[-1.5, -0.5, 0.5, 1.5].map((dx) => (
        <mesh key={dx} position={[x + dx, 1.3, -ROOM.d + 0.65]}><boxGeometry args={[0.3, 0.25, 0.15]} /><meshStandardMaterial color="#f87171" /></mesh>
      ))}
    </>
  )
}

export function Building() {
  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[15, 0.5, 15]} position={[0, -0.5, 0]} />
      </RigidBody>
      {/* lantai lorong + tiap ruang (warna penanda template) */}
      <mesh receiveShadow rotation-x={-Math.PI / 2} position={[0, 0.001, 2]}><planeGeometry args={[20, 4]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
      {STATIONS.map((s) => (
        <mesh key={s.no} receiveShadow rotation-x={-Math.PI / 2} position={[s.x, 0.001, -ROOM.d / 2]}><planeGeometry args={[ROOM.w, ROOM.d]} /><meshStandardMaterial color={s.warna} /></mesh>
      ))}
      {WALLS.map((b, i) => <Solid key={i} b={b} color="#f1f5f9" />)}
      {STATIONS.map((s) => <Sign key={s.no} {...s} />)}
      <KonselingRoom x={STATIONS[0].x} />
    </>
  )
}
