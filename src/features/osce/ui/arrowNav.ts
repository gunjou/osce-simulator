// Navigasi panah ala game: pilih tombol terdekat ke arah yang ditekan (murni, dicek di arrowNav.check.ts).
export type Pt = { x: number; y: number }
export type Dir = 'up' | 'down' | 'left' | 'right'
const V: Record<Dir, Pt> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } }

/** Indeks tujuan dari `cur` ke arah `dir`; ujung atas/bawah melingkar, kiri/kanan berhenti. */
export function pickNext(pts: Pt[], cur: number, dir: Dir): number {
  const c = pts[cur], v = V[dir]
  if (!c) return 0
  let best = -1, bestScore = Infinity
  pts.forEach((p, i) => {
    const along = (p.x - c.x) * v.x + (p.y - c.y) * v.y
    const across = Math.abs((p.x - c.x) * v.y - (p.y - c.y) * v.x)
    if (i === cur || along <= 1) return
    const score = along + across * 2 // utamakan yang sebaris/sekolom
    if (score < bestScore) { bestScore = score; best = i }
  })
  if (best >= 0 || v.y === 0) return best >= 0 ? best : cur
  // melingkar: ke baris paling ujung seberang, kolom terdekat
  let wrap = cur, key = Infinity
  pts.forEach((p, i) => {
    const k = p.y * v.y * 1e4 + Math.abs(p.x - c.x)
    if (k < key) { key = k; wrap = i }
  })
  return wrap
}
