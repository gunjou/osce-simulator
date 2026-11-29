import { useLayoutEffect, type RefObject } from 'react'

/** Skala seragam (CSS zoom) agar elemen muat di layar tanpa mengubah proporsinya. Tidak membesarkan (maks 1);
 *  di bawah `min` elemen tetap di skala `min` dan wadahnya bisa digulir (dokumen panjang tetap terbaca). */
export function useFitScale(ref: RefObject<HTMLElement | null>, min = 0.6, pad = 24) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      el.style.zoom = '1'
      const s = Math.min(1, (innerHeight - pad * 2) / el.offsetHeight, (innerWidth - pad * 2) / el.offsetWidth)
      el.style.zoom = String(Math.max(min, s))
    }
    fit()
    addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, [ref, min, pad])
}
