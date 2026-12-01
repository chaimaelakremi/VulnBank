import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox, Float, Text } from '@react-three/drei';
import * as THREE from 'three';

// A beveled metallic bank card that floats, catches environment light, and
// tilts toward the pointer. Pure WebGL geometry (no textures) so it loads fast.
export default function Card3D({ parallax = true, spin = false }: { parallax?: boolean; spin?: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { pointer } = useThree();

  useFrame((_, dt) => {
    if (!group.current) return;
    if (spin) {
      group.current.rotation.y += dt * 0.35;
    } else if (parallax) {
      // ease rotation toward the pointer for a responsive tilt
      const ty = pointer.x * 0.5;
      const tx = -pointer.y * 0.35;
      group.current.rotation.y += (ty - group.current.rotation.y) * Math.min(1, dt * 4);
      group.current.rotation.x += (tx - group.current.rotation.x) * Math.min(1, dt * 4);
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.7}>
      <group ref={group} rotation={[0.1, -0.35, 0]}>
        {/* card body */}
        <RoundedBox args={[3.37, 2.12, 0.1]} radius={0.11} smoothness={8} castShadow receiveShadow>
          <meshStandardMaterial color="#0c2b2b" metalness={0.95} roughness={0.26} envMapIntensity={1.4} />
        </RoundedBox>
        {/* faint teal sheen plate just above the surface */}
        <mesh position={[0, 0, 0.051]}>
          <planeGeometry args={[3.37, 2.12]} />
          <meshStandardMaterial color="#113f3b" metalness={1} roughness={0.35} transparent opacity={0.35} />
        </mesh>
        {/* EMV chip */}
        <RoundedBox args={[0.5, 0.4, 0.04]} radius={0.05} smoothness={4} position={[-1.1, 0.45, 0.06]}>
          <meshStandardMaterial color="#d9b24a" metalness={1} roughness={0.3} envMapIntensity={1.6} />
        </RoundedBox>
        {/* brand + number */}
        <Text position={[-1.1, -0.35, 0.07]} fontSize={0.2} color="#e8eef5" anchorX="left" letterSpacing={0.08} font={undefined}>
          VULNBANK
        </Text>
        <Text position={[-1.1, -0.68, 0.07]} fontSize={0.16} color="#9fb3b0" anchorX="left" letterSpacing={0.14}>
          ••••  ••••  ••••  3002
        </Text>
        <Text position={[1.15, -0.72, 0.07]} fontSize={0.22} color="#2dd4bf" anchorX="right" fontWeight={700 as any}>
          VISA
        </Text>
      </group>
    </Float>
  );
}
