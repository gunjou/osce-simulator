import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router'
import './index.css'
import { osceRoutes } from './features/osce/routes'

// shortcut: "/" ke main menu OSCE karena belum ada halaman lain; hapus saat integrasi Syndrome UKAI.
const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/osce" replace /> },
  ...osceRoutes,
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
