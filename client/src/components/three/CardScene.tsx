import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, ContactShadows, AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import Card3D from './Card3D';
import Particles from './Particles';

// Full hero WebGL scene. Default-exported for React.lazy code-splitting.
// `active` toggles the render loop so we stop drawing when offscreen / tab hidden.
export default function CardScene({ active = true, spin = false, showParticles = true }: { active?: boolean; spin?: boolean; showParticles?: boolean }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.6]}                        // cap pixel ratio for performance
      frameloop={active ? 'always' : 'never'} // pause rendering when inactive
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 6], fov: 38 }}
    >
      <PerformanceMonitor />
      <AdaptiveDpr pixelated />
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-6, -2, -4]} intensity={0.6} color="#38bdf8" />
      <spotLight position={[0, 4, 3]} angle={0.5} penumbra={1} intensity={1.2} color="#2dd4bf" />

      <Suspense fallback={null}>
        {showParticles && <Particles />}
        <Card3D parallax={!spin} spin={spin} />
        <Environment preset="city" />
        <ContactShadows position={[0, -1.6, 0]} opacity={0.5} scale={10} blur={2.6} far={3} color="#000000" />
      </Suspense>

      <EffectComposer>
        <Bloom luminanceThreshold={0.35} luminanceSmoothing={0.9} intensity={0.55} mipmapBlur />
      </EffectComposer>
    </Canvas>
  );
}
