import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Physics, RigidBody } from '@react-three/rapier'

// Smoke test: R3F + drei + Rapier + Tailwind. Diganti route /osce di Fase 0.
export default function App() {
  return (
    <div className="relative h-full bg-slate-900">
      <Canvas shadows camera={{ position: [4, 4, 6] }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 8, 3]} castShadow />
        <Physics>
          <RigidBody position={[0, 4, 0]} colliders="cuboid">
            <mesh castShadow><boxGeometry /><meshStandardMaterial color="orange" /></mesh>
          </RigidBody>
          <RigidBody type="fixed">
            <mesh receiveShadow position={[0, -0.5, 0]}><boxGeometry args={[10, 1, 10]} /><meshStandardMaterial color="#94a3b8" /></mesh>
          </RigidBody>
        </Physics>
        <OrbitControls />
      </Canvas>
      <div className="absolute top-4 left-4 rounded bg-white/90 px-3 py-1 text-sm font-semibold">OSCE Apoteker 3D — setup OK</div>
    </div>
  )
}
