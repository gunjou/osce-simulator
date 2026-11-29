import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import './index.css'
import { osceRoutes } from './features/osce/routes'

// OSCE Simulator berjalan sebagai service tersendiri (game di "/"); lihat DECISIONS §Integrasi.
const router = createBrowserRouter(osceRoutes)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
