import { useEffect, type RefObject } from 'react'
import { pickNext, type Dir } from './arrowNav'

const KEYS: Record<string, Dir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }

/** Panah memindah fokus antar tombol di `root`, hover = fokus, Esc = `onBack`. Enter/Spasi = bawaan tombol. */
export function useArrowNav(root: RefObject<HTMLElement | null>, onBack?: () => void, active = true) {
  useEffect(() => {
    const el = root.current
    if (!active || !el) return
    const btns = () => [...el.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')]
    if (!el.contains(document.activeElement)) (el.querySelector<HTMLButtonElement>('button[aria-pressed="true"], button[data-autofocus]') ?? btns()[0])?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onBack) { e.preventDefault(); onBack(); return }
      const dir = KEYS[e.key]
      if (!dir) return
      e.preventDefault()
      const b = btns(), i = b.indexOf(document.activeElement as HTMLButtonElement)
      const pts = b.map((x) => { const r = x.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
      b[i < 0 ? 0 : pickNext(pts, i, dir)]?.focus()
    }
    const onOver = (e: PointerEvent) => {
      const b = (e.target as Element).closest('button')
      if (e.pointerType === 'mouse' && b && !b.disabled && el.contains(b)) b.focus({ preventScroll: true })
    }
    window.addEventListener('keydown', onKey)
    el.addEventListener('pointerover', onOver)
    return () => { window.removeEventListener('keydown', onKey); el.removeEventListener('pointerover', onOver) }
  }, [root, onBack, active])
}
