import { useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { useExam } from '../state/examStore'
import { DOOR_H, DOOR_W } from './layout'
import { PALETTE } from './palette'

const FONT = "'Plus Jakarta Sans Variable', system-ui, sans-serif"
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  draw(c.getContext('2d')!)
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4
  return t
}
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r) }

/** Kursi blocky (dudukan padat, bisa ditabrak). rot = arah hadap (rad). */
export function Chair({ x, z, rot = 0 }: { x: number; z: number; rot?: number }) {
  const legs: [number, number][] = [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]
  return (
    <RigidBody type="fixed" colliders={false} position={[x, 0, z]} rotation-y={rot}>
      <CuboidCollider args={[0.25, 0.45, 0.25]} position={[0, 0.45, 0]} />
      <mesh castShadow receiveShadow position={[0, 0.47, 0]}><boxGeometry args={[0.52, 0.08, 0.52]} /><meshStandardMaterial color={PALETTE.brand} roughness={0.7} /></mesh>
      <mesh castShadow position={[0, 0.85, -0.23]}><boxGeometry args={[0.52, 0.6, 0.06]} /><meshStandardMaterial color={PALETTE.brand} roughness={0.7} /></mesh>
      {legs.map(([lx, lz]) => (
        <mesh key={`${lx}${lz}`} castShadow position={[lx, 0.22, lz]}><boxGeometry args={[0.05, 0.44, 0.05]} /><meshStandardMaterial color={PALETTE.trim} metalness={0.4} roughness={0.4} /></mesh>
      ))}
    </RigidBody>
  )
}

function wrap(g: CanvasRenderingContext2D, text: string, maxW: number) {
  const lines: string[] = []; let line = ''
  for (const w of text.split(' ')) { const t = line ? `${line} ${w}` : w; if (g.measureText(t).width > maxW && line) { lines.push(line); line = w } else line = t }
  if (line) lines.push(line)
  return lines
}

/** Lembar instruksi peserta ditempel di dinding samping pintu (pajangan; isinya teks station). */
export function InstructionSheet({ i, x }: { i: number; x: number }) {
  const st = useExam((s) => s.exam.stations[i])
  const map = useMemo(() => canvasTex(420, 594, (g) => {
    g.fillStyle = '#fffdf8'; g.fillRect(0, 0, 420, 594)
    g.fillStyle = PALETTE.brand; g.fillRect(0, 0, 420, 70)
    g.fillStyle = '#fff'; g.font = `800 26px ${FONT}`; g.textBaseline = 'middle'; g.fillText('INSTRUKSI PESERTA', 28, 36)
    g.fillStyle = PALETTE.accent; g.fillRect(0, 70, 420, 6)
    g.fillStyle = '#1f1a1a'; g.textBaseline = 'alphabetic'
    g.font = `700 16px ${FONT}`; g.fillStyle = '#a16207'; g.fillText(`STATION ${st?.no ?? i + 1}`, 28, 112)
    g.fillStyle = '#1f1a1a'; g.font = `800 24px ${FONT}`
    let y = 146
    for (const l of wrap(g, st?.judul ?? '', 364)) { g.fillText(l, 28, y); y += 30 }
    g.font = `500 17px ${FONT}`; g.fillStyle = '#4a4240'; y += 10
    for (const l of wrap(g, st?.instruksi ?? '', 364)) { g.fillText(l, 28, y); y += 25 }
    g.strokeStyle = '#e9e6e3'; g.lineWidth = 2; y += 16
    for (; y < 540; y += 28) { g.beginPath(); g.moveTo(28, y); g.lineTo(392, y); g.stroke() } // garis isian kosong
    g.fillStyle = '#a8a29e'; g.font = `600 13px ${FONT}`; g.fillText('Syndrome UKAI · OSCE Simulator', 28, 574)
  }), [st, i])
  return (
    <group position={[x + DOOR_W / 2 + 1, 1.6, 0.115]} rotation-z={0.02} scale={1.3}>
      <mesh position={[0, 0, -0.004]}><planeGeometry args={[0.66, 0.9]} /><meshStandardMaterial color={PALETTE.brandDark} /></mesh>
      <mesh><planeGeometry args={[0.6, 0.85]} /><meshStandardMaterial map={map} roughness={0.95} /></mesh>
      {/* selotip di sudut atas */}
      {[-0.26, 0.26].map((tx) => (
        <mesh key={tx} position={[tx, 0.42, 0.002]} rotation-z={tx > 0 ? -0.6 : 0.6}><planeGeometry args={[0.16, 0.05]} /><meshStandardMaterial color="#f5e6a8" transparent opacity={0.85} /></mesh>
      ))}
    </group>
  )
}

// Identitas tiap template untuk etiket pintu: warna, subjudul, ikon.
const KIND = {
  konseling: { nama: 'Konseling', color: PALETTE.brand, sub: 'Konseling & swamedikasi', icon: 'bubble' },
  racik: { nama: 'Racik', color: '#a16207', sub: 'Skrining & peracikan resep', icon: 'mortar' },
  distribusi: { nama: 'Distribusi', color: '#15803d', sub: 'Pengadaan & distribusi', icon: 'box' },
  pembuatan: { nama: 'Pembuatan', color: '#1d4ed8', sub: 'Perancangan, produksi, QC/QA', icon: 'flask' },
  istirahat: { nama: 'Istirahat', color: '#736b68', sub: 'Tanpa tugas', icon: 'pause' },
} as const

function drawIcon(g: CanvasRenderingContext2D, kind: 'bubble' | 'mortar' | 'box' | 'flask' | 'pause', cx: number, cy: number) {
  g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 10; g.lineCap = 'round'; g.lineJoin = 'round'
  if (kind === 'bubble') {
    rr(g, cx - 52, cy - 42, 104, 72, 20); g.fill()
    g.beginPath(); g.moveTo(cx - 24, cy + 26); g.lineTo(cx - 34, cy + 50); g.lineTo(cx, cy + 28); g.fill()
    g.fillStyle = PALETTE.brand; for (const dx of [-26, 0, 26]) { g.beginPath(); g.arc(cx + dx, cy - 6, 8, 0, Math.PI * 2); g.fill() }
  } else if (kind === 'mortar') {
    g.beginPath(); g.moveTo(cx + 8, cy - 4); g.lineTo(cx + 46, cy - 52); g.stroke() // alu
    g.beginPath(); g.moveTo(cx - 56, cy - 6); g.lineTo(cx + 56, cy - 6); g.arc(cx, cy - 6, 56, 0, Math.PI); g.fill() // lumpang
    g.fillRect(cx - 30, cy + 44, 60, 12)
  } else if (kind === 'flask') {
    g.fillRect(cx - 14, cy - 56, 28, 36) // leher labu
    g.beginPath(); g.moveTo(cx - 14, cy - 22); g.lineTo(cx - 54, cy + 52); g.lineTo(cx + 54, cy + 52); g.lineTo(cx + 14, cy - 22); g.fill()
  } else if (kind === 'pause') {
    g.fillRect(cx - 38, cy - 50, 26, 100); g.fillRect(cx + 12, cy - 50, 26, 100)
  } else {
    g.fillRect(cx - 50, cy - 30, 100, 80)
    g.beginPath(); g.moveTo(cx - 50, cy - 30); g.lineTo(cx - 30, cy - 54); g.lineTo(cx + 70, cy - 54); g.lineTo(cx + 50, cy - 30); g.fill()
    g.fillStyle = '#15803d'; g.fillRect(cx - 8, cy - 30, 16, 34)
  }
}

/** Etiket station di atas pintu: badan label putih bergaya etiket obat, pita warna template + ikon + nomor besar. */
export function StationSign({ i, x }: { i: number; x: number }) {
  const st = useExam((s) => s.exam.stations[i])
  const k = KIND[st?.template ?? 'konseling']
  const map = useMemo(() => canvasTex(1024, 288, (g) => {
    g.clearRect(0, 0, 1024, 288)
    rr(g, 8, 8, 1008, 272, 36); g.fillStyle = '#fff'; g.fill()
    g.lineWidth = 8; g.strokeStyle = k.color; g.stroke()
    g.save(); rr(g, 8, 8, 1008, 272, 36); g.clip()
    g.fillStyle = k.color; g.fillRect(0, 0, 272, 288) // pita kiri berikon
    g.restore()
    drawIcon(g, k.icon, 140, 150)
    // nomor station dalam lingkaran emas
    g.fillStyle = PALETTE.accent; g.beginPath(); g.arc(912, 144, 74, 0, Math.PI * 2); g.fill()
    g.fillStyle = '#fff'; g.font = `800 96px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(st?.no ?? i + 1), 912, 150)
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'
    g.fillStyle = k.color; g.font = `800 28px ${FONT}`; g.fillText(`STATION ${st?.no ?? i + 1}`, 312, 92)
    g.fillStyle = '#1f1a1a'; g.font = `800 80px ${FONT}`; g.fillText(k.nama, 308, 170)
    g.fillStyle = '#736b68'; g.font = `600 30px ${FONT}`; g.fillText(k.sub, 312, 224)
    // garis putus-putus khas etiket
    g.setLineDash([14, 10]); g.strokeStyle = '#e9e6e3'; g.lineWidth = 4; g.beginPath(); g.moveTo(312, 246); g.lineTo(820, 246); g.stroke()
  }), [st, i, k])
  return (
    <mesh position={[x, DOOR_H + 0.42, 0.12]}>
      <planeGeometry args={[2.8, 0.79]} />
      <meshBasicMaterial map={map} transparent toneMapped={false} />
    </mesh>
  )
}
