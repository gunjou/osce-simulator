import type { MouseEvent, PointerEvent } from 'react'

/** Klik yang tetap jalan saat jari lain memegang joystick: browser tidak mengirim `click` untuk sentuhan kedua (multi-touch), jadi sentuhan ditangani di pointerup dan `click` susulannya diabaikan. */
let viaTouch = false // tingkat modul: fn bisa memicu render ulang sebelum click susulan tiba
export function tapProps(fn?: (e: MouseEvent<HTMLButtonElement>) => void) {
  return {
    onPointerUp: (e: PointerEvent<HTMLButtonElement>) => { if (e.pointerType !== 'touch' || !fn) return; viaTouch = true; fn(e); setTimeout(() => { viaTouch = false }, 400) },
    onClick: (e: MouseEvent<HTMLButtonElement>) => { if (!viaTouch) fn?.(e) },
  }
}
