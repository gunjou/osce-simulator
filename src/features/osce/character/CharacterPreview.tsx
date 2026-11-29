import { Suspense, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import { CharacterModel } from './CharacterModel'
import { useSkinUrl } from './composeSkin'
import type { Loadout } from './loadout'
import type { Gait } from '../engine/rig'

/** Preview 3D karakter (idle), bisa diputar dengan geser. Dipakai di main menu & halaman Karakter. */
export default function CharacterPreview({ loadout, rotate = false }: { loadout: Loadout; rotate?: boolean }) {
  const url = useSkinUrl(loadout)
  const gait = useRef<Gait>({ motion: 'idle', rate: 1 })
  return (
    <Canvas camera={{ position: [0, 0.5, 4.6], fov: 32 }} dpr={[1, 2]} className="touch-none" aria-label="Pratinjau karakter">
      <hemisphereLight args={['#fffaf0', '#531d1d', 1.4]} />
      <directionalLight position={[2, 4, 3]} intensity={1.2} />
      <Suspense fallback={null}>
        {url && <group position={[0, -0.8, 0]}><CharacterModel textureUrl={url} gait={gait} ready={false} /></group>}
      </Suspense>
      <ContactShadows position={[0, -0.8, 0]} opacity={0.45} scale={3} blur={2.4} far={1.5} />
      <OrbitControls enablePan={false} enableZoom={false} autoRotate={rotate} autoRotateSpeed={1.2}
        minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI / 2} target={[0, -0.1, 0]} />
    </Canvas>
  )
}
