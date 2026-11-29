import type { RouteObject } from 'react-router'
import { OscePlayRoute } from './routes/OscePlayRoute'

export const osceRoutes: RouteObject[] = [
  // main menu & pembuat karakter tampil di atas scene game (bukan halaman terpisah)
  { path: 'osce', Component: OscePlayRoute },
  { path: 'osce/play', Component: OscePlayRoute },
]
