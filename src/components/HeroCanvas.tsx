import { Suspense, useRef, forwardRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Procedural rune — gold torus knot with glowing core and orbital rings */
function RuneGeometry({ brandColor, scrollY }: { brandColor: string, scrollY: number }) {
  const groupRef = useRef<THREE.Group>(null);

  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#d4a030'),
        metalness: 0.95,
        roughness: 0.08,
        emissive: new THREE.Color('#6b4f1a'),
        emissiveIntensity: 0.5,
      }),
    []
  );

  const ringMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#c0c0c0'),
        metalness: 0.9,
        roughness: 0.1,
        emissive: new THREE.Color('#555'),
        emissiveIntensity: 0.15,
      }),
    []
  );

  const glowMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#ffffff'),
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 3,
        toneMapped: false,
      }),
    []
  );

  // Smoothly transition glow color and handle scroll-based rotation and scaling
  useFrame(() => {
    if (groupRef.current) {
      // Rotation based purely on scroll depth
      // Window inner height is a good scaling factor
      const vh = window.innerHeight;
      const scrollProgress = scrollY / (2 * vh); // Normalize across our 200vh scroll height
      
      // Target rotation towards the user (horizontal axis, rotating down/towards user)
      const targetRotationX = scrollProgress * Math.PI; // Full half rotation over the scroll
      
      // Lerp rotation for smoothness
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotationX, 0.1);
      
      // Make sure Y and Z rotations stay 0 (no idle movement)
      groupRef.current.rotation.y = 0;
      groupRef.current.rotation.z = 0;

      // Scale model from small (0.4) to large (1.5) as user scrolls
      const targetScale = 0.4 + (scrollProgress * 1.1);
      groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
    
    // Lerp towards target color
    const targetColor = new THREE.Color(brandColor);
    glowMat.color.lerp(targetColor, 0.05);
    glowMat.emissive.lerp(targetColor, 0.05);
  });

  return (
    <group ref={groupRef}>
      <mesh material={goldMat}>
        <torusKnotGeometry args={[0.8, 0.25, 128, 32, 2, 3]} />
      </mesh>
      <mesh material={ringMat} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.6, 0.04, 16, 64]} />
      </mesh>
      <mesh material={ringMat} rotation={[Math.PI / 3, Math.PI / 6, 0]}>
        <torusGeometry args={[1.8, 0.03, 16, 64]} />
      </mesh>
      <mesh material={ringMat} rotation={[Math.PI / 2.5, -Math.PI / 4, Math.PI / 5]}>
        <torusGeometry args={[2.0, 0.025, 16, 64]} />
      </mesh>
      {/* Glow core */}
      <mesh material={glowMat}>
        <sphereGeometry args={[0.2, 32, 32]} />
      </mesh>
    </group>
  );
}

function Spinner() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_s, d) => {
    if (ref.current) {
      ref.current.rotation.y += d * 0.4;
    }
  });
  return (
    <mesh ref={ref}>
      <octahedronGeometry args={[0.5, 0]} />
      <meshStandardMaterial color="#444" wireframe />
    </mesh>
  );
}

const HeroCanvas = forwardRef<HTMLDivElement, { brandColor: string, scrollY: number }>((props, ref) => {
  return (
    <div className="fixed inset-0 z-0">
      {/* We apply the mask here. When zoomed, it essentially disappears */}
      <div ref={ref} className="w-full h-full rune-canvas-mask relative z-0">
        <Canvas
          camera={{ position: [0, 0, 5], fov: 50 }}
          className="pointer-events-none"
          gl={{ antialias: true, alpha: false }}
          dpr={[1, 2]}
          style={{ background: '#000000' }}
        >
          {/* Scene background = black */}
          <color attach="background" args={['#000000']} />

          <ambientLight intensity={0.6} />
          <directionalLight position={[8, 10, 5]} intensity={3} color="#fff8e8" />
          <directionalLight position={[-5, -3, -5]} intensity={0.8} color="#d0d8ff" />
          <directionalLight position={[0, 5, -8]} intensity={1.2} color="#ffe0d0" />
          <pointLight position={[0, 0, 3]} intensity={1} color="#ffd700" />

          <Suspense fallback={<Spinner />}>
            <RuneGeometry brandColor={props.brandColor} scrollY={props.scrollY} />
          </Suspense>
        </Canvas>
      </div>
    </div>
  );
});

HeroCanvas.displayName = 'HeroCanvas';
export default HeroCanvas;
