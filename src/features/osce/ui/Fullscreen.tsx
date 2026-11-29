import { useEffect, useState } from 'react'
import { Maximize } from 'lucide-react'
import { Button } from '../../../components/ui/Button'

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
    <Button variant="secondary" size="sm" onClick={() => void enterFullscreen()} className="shadow-sm">
      <Maximize className="size-4" aria-hidden />Layar penuh
    </Button>
  )
}
