import type { RouteObject } from 'react-router'
import { OscePlayRoute } from './routes/OscePlayRoute'
import { lazyPage } from './routes/lazyPage'

export const osceRoutes: RouteObject[] = [
  { path: 'osce', Component: lazyPage(() => import('./routes/MainMenu')) },
  { path: 'osce/karakter', Component: lazyPage(() => import('./routes/CharacterCreator')) },
  { path: 'osce/play', Component: OscePlayRoute },
]
