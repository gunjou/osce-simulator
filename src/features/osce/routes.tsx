import type { RouteObject } from 'react-router'
import { Navigate, redirect } from 'react-router'
import { OscePlayRoute } from './routes/OscePlayRoute'

// Service tersendiri: game di root. Syndrome UKAI nanti cukup redirect /osce → URL service ini.
export const osceRoutes: RouteObject[] = [
  // main menu & pembuat karakter tampil di atas scene game (bukan halaman terpisah)
  { path: '/', Component: OscePlayRoute },
  { path: 'play', Component: OscePlayRoute },
  // tautan lama /osce/... tetap jalan (query mis. ?cepat ikut dibawa)
  { path: 'osce/*', loader: ({ request }) => { const u = new URL(request.url); return redirect((u.pathname.replace(/^\/osce/, '') || '/') + u.search) } },
  { path: '*', element: <Navigate to="/" replace /> },
]
