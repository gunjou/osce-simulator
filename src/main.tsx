import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import './index.css'
import { osceRoutes } from './features/osce/routes'

// shortcut: redirect "/" ke /osce/play karena belum ada halaman lain; hapus saat integrasi Syndrome UKAI.
const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/osce/play" replace /> },
  ...osceRoutes,
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
