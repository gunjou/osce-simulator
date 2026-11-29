import { lazy, Suspense, type ComponentType } from 'react'

/** Halaman lazy dengan latar merek selagi kodenya diunduh (tanpa kedip putih). */
export function lazyPage(load: () => Promise<{ default: ComponentType }>) {
  const Page = lazy(load)
  return function LazyPage() {
    return <Suspense fallback={<div className="tone-brand h-full" />}><Page /></Suspense>
  }
}
