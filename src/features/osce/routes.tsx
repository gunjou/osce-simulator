import type { RouteObject } from 'react-router'

// Lazy: bundle three.js/Rapier hanya dimuat saat route /osce dibuka.
export const osceRoutes: RouteObject[] = [
  { path: 'osce/play', lazy: async () => ({ Component: (await import('./routes/OscePlay')).default }) },
]
