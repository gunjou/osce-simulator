import { useEffect, useState } from 'react'
import { BODY_SKIN_BASE, HEAD, applyHijab, copyHead, recolorPants, recolorSkin, type Px } from './skinPixels'
import { CHARS, FACES, type Loadout } from './loadout'

export const tex = (name: string) => `/models/blocky/Textures/texture-${name}.png`
const ARMS_HANDS: [number, number, number, number] = [480, 536, 1024, 790]

const imgCache = new Map<string, Promise<HTMLImageElement>>()
const loadImg = (src: string) => {
  let p = imgCache.get(src)
  if (!p) {
    p = new Promise((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = err; i.src = src })
    imgCache.set(src, p)
  }
  return p
}
const pixels = (img: HTMLImageElement) => {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.drawImage(img, 0, 0)
  const d = g.getImageData(0, 0, c.width, c.height)
  return { c, g, d, px: { data: d.data, width: d.width, height: d.height } as Px }
}

/** Gabungkan atlas: badan pakaian pilihan + kepala wajah pilihan, lalu warna kulit, hijab, celana. -> data URL PNG. */
export async function composeSkin(l: Loadout): Promise<string> {
  const face = FACES.find((f) => f.id === l.face) ?? FACES[0]
  const outfit = l.outfit ?? 'apoteker'
  const [bodyImg, faceImg] = await Promise.all([loadImg(tex(outfit)), loadImg(tex(face.id))])
  const body = pixels(bodyImg), head = pixels(faceImg)
  copyHead(body.px, head.px)
  if (face.kulit) recolorSkin(body.px, HEAD, face.kulit, l.skin) // wajah & telinga (manusia saja)
  const o = CHARS.find((c) => c.id === outfit)
  const handBase = outfit === 'apoteker' ? BODY_SKIN_BASE : o?.badan ?? o?.kulit
  if (handBase) recolorSkin(body.px, ARMS_HANDS, handBase, l.skin) // tangan & leher
  if (l.hijab && face.kulit) applyHijab(body.px, l.skin, l.hijab)
  if (l.pants) recolorPants(body.px, l.pants)
  body.g.putImageData(body.d, 0, 0)
  return body.c.toDataURL('image/png')
}

const urlCache = new Map<string, string>()

/** URL tekstur hasil komposisi untuk loadout (null selagi dibuat). Di-cache per kombinasi. */
export function useSkinUrl(l: Loadout) {
  const key = JSON.stringify(l)
  const cached = urlCache.get(key)
  const [last, setLast] = useState<string | null>(null)
  useEffect(() => {
    if (urlCache.has(key)) return
    let alive = true
    composeSkin(JSON.parse(key) as Loadout).then((url) => { urlCache.set(key, url); if (alive) setLast(url) })
    return () => { alive = false }
  }, [key])
  // selagi kombinasi baru dibuat, tetap tampilkan skin terakhir (preview tidak berkedip)
  return cached ?? last
}
