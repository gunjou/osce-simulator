import { useEffect, useState } from 'react'
import { Maximize } from 'lucide-react'

type FsDoc = Document & { webkitFullscreenElement?: Element | null }
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void }
type LockableOrientation = ScreenOrientation & { lock?: (o: 'landscape') => Promise<void> }

const isFullscreen = () => !!(document.fullscreenElement ?? (document as FsDoc).webkitFullscreenElement)
// iPhone Safari tidak punya Fullscreen API untuk elemen non-video -> tombol disembunyikan di sana
const supported = () => {
  const el = document.documentElement as FsEl
  return !!(el.requestFullscreen ?? el.webkitRequestFullscreen)
}

async function enterFullscreen() {
  const el = document.documentElement as FsEl
  try {
    if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' })
    else await el.webkitRequestFullscreen?.()
    await (screen.orientation as LockableOrientation | undefined)?.lock?.('landscape') // Android; diabaikan bila tak didukung
  } catch { /* ditolak browser: tombol tetap tersedia */ }
}

/** Perangkat sentuh: masuk layar penuh pada sentuhan pertama; tombol untuk masuk lagi bila keluar. */
export function Fullscreen() {
  const [full, setFull] = useState(isFullscreen)

  useEffect(() => {
    if (!supported()) return
    const onChange = () => setFull(isFullscreen())
    const first = () => { if (!isFullscreen()) void enterFullscreen() }
    document.addEventListener('fullscreenchange', onChange)
    document.addEventListener('webkitfullscreenchange', onChange)
    window.addEventListener('pointerdown', first, { once: true }) // butuh gestur pengguna
    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      document.removeEventListener('webkitfullscreenchange', onChange)
      window.removeEventListener('pointerdown', first)
    }
  }, [])

  if (full || !supported()) return null
  return (
    <button type="button" onClick={() => void enterFullscreen()} aria-label="Layar penuh"
      className="group relative flex h-11 items-center gap-2 overflow-hidden rounded-lg border-2 border-accent bg-ink/75 pr-3 pl-1.5 text-xs font-extrabold tracking-wider text-white uppercase shadow-[0_0_18px_rgb(234_179_8/0.35)] backdrop-blur-md active:scale-95">
      {/* kilau menyapu berkala agar tombol menarik perhatian */}
      <span className="shine pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/25" aria-hidden />
      <span className="relative grid size-8 place-items-center rounded-md bg-accent text-white"><Maximize className="size-5 animate-pulse" aria-hidden /></span>
      <span className="relative leading-tight">Layar<br />penuh</span>
    </button>
  )
}
