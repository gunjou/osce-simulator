import { lazy, Suspense } from 'react'
import { LoadingScreen } from '../ui/LoadingScreen'

// Lazy: bundle three.js/Rapier hanya dimuat saat route /osce dibuka; selama diunduh tampil layar loading.
const OscePlay = lazy(() => import('./OscePlay'))

export function OscePlayRoute() {
  return (
    <div className="relative h-full">
      <Suspense fallback={<LoadingScreen />}><OscePlay /></Suspense>
    </div>
  )
}
