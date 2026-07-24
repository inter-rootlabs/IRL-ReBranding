import { Suspense, useRef, forwardRef, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { useRuneState } from '../hooks/useRuneState';
import ExploreModal from './ExploreModal';
import AtomNucleus from './AtomNucleus';
import AtomOrbitBody from './AtomOrbitBody';

// ── Brand color constants (single source of truth) ──
const BRAND_COLORS = {
  studio:  '#7ED321',
  skald:   '#FF6B1A',
  sindrok: '#0080FF',
} as const;

// ── Orbit configuration for each electron ──
const ORBIT_CONFIG = [
  {
    color: BRAND_COLORS.studio,
    label: 'STUDIO',
    ringText: 'Production House',
    orbitRadius: 2.0,
    orbitSpeed: 0.6,
    ringDriftSpeed: 0.08,
    // [0.15, 0, 0] tilts slightly forward so it has thickness, but remains horizontal (_)
    orbitTiltAxis: [0.15, 0, 0] as [number, number, number],
  },
  {
    color: BRAND_COLORS.skald,
    label: 'SKALD',
    ringText: 'Marketing Agency',
    orbitRadius: 2.2,
    orbitSpeed: 0.45,
    ringDriftSpeed: 0.05,
    // [0.15, 0, Math.PI / 6] tilts slightly forward and rotates 30deg CCW (/)
    orbitTiltAxis: [0.15, 0, Math.PI / 6] as [number, number, number],
  },
  {
    color: BRAND_COLORS.sindrok,
    label: 'SINDROK',
    ringText: 'Software Developers',
    orbitRadius: 2.4,
    orbitSpeed: 0.35,
    ringDriftSpeed: 0.12,
    // [0.15, 0, -Math.PI / 6] tilts slightly forward and rotates 30deg CW (\)
    orbitTiltAxis: [0.15, 0, -Math.PI / 6] as [number, number, number],
  },
];


function AtomSystem({ scrollProgress }: { scrollProgress: number }) {
  const { state, setState } = useRuneState();
  const groupRef = useRef<THREE.Group>(null);

  // State transitions driven by scroll progress
  // At scrollProgress ~0.50, the scale formula (0.1 + scroll * 2.2) reaches its max (1.2)
  useEffect(() => {
    if (scrollProgress > 0.5 && state === 'landing') {
      setState('fullscale');
      setTimeout(() => setState('interact'), 500);
    } else if (scrollProgress <= 0.5 && state !== 'landing') {
      setState('landing');
    }
  }, [scrollProgress, state, setState]);

  // Scale and rotation animation
  useFrame(() => {
    if (groupRef.current) {
      // Scale: starts small (0.1) and scales up faster, capping at 1.2
      // Multiplying scrollProgress by 2.2 means it hits max scale halfway down the scroll
      const targetScale = state === 'landing' ? Math.min(0.1 + (scrollProgress * 2.2), 1.2) : 1.2;
      groupRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        0.15 // increased from 0.1 for snappier response
      );
      
      // X-axis rotation (rotate completely)
      // Text disappears at scrollProgress = 0.375 (1.5vh / 4vh). 
      // We map progress so that rotation reaches exactly 360 degrees (2*PI) at that exact moment.
      const rotationProgress = Math.min(scrollProgress / 0.375, 1);
      const targetRotationX = rotationProgress * (Math.PI * 2);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotationX,
        0.1
      );
    }
  });

  return (
    <group ref={groupRef}>
      {/* Central nucleus sphere */}
      <AtomNucleus />

      {/* Orbiting electron spheres */}
      {ORBIT_CONFIG.map((cfg) => (
        <AtomOrbitBody key={cfg.label} {...cfg} />
      ))}
    </group>
  );
}


function SceneControls() {
  const { state } = useRuneState();
  return (
    <OrbitControls
      enableZoom={false}
      enablePan={false}
      minPolarAngle={Math.PI / 2}
      maxPolarAngle={Math.PI / 2}
      enableDamping={true}
      dampingFactor={0.08}
      autoRotate={state === 'landing' || state === 'interact'}
      autoRotateSpeed={2}
    />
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

const PortalOverlay = () => {
  const { state, selectedBrand } = useRuneState();
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    if (state === 'transitioning') {
      const timer = setTimeout(() => setOpacity(1), 200);
      const navTimer = setTimeout(() => {
        // Navigate to the selected brand page
        window.location.href = `/${selectedBrand}`;
      }, 1000);
      return () => { clearTimeout(timer); clearTimeout(navTimer); };
    } else {
      setOpacity(0);
    }
  }, [state, selectedBrand]);

  // Updated brand colors
  const getPortalColor = () => {
    if (selectedBrand === 'sindrok') return BRAND_COLORS.sindrok;
    if (selectedBrand === 'skald') return BRAND_COLORS.skald;
    return 'transparent';
  };

  return (
    <div 
      className="absolute inset-0 z-50 pointer-events-none transition-opacity duration-1000 ease-in-out"
      style={{
        opacity,
        backgroundColor: getPortalColor(),
        mixBlendMode: 'screen'
      }}
    />
  );
};

const HeroCanvas = forwardRef<HTMLDivElement, { scrollProgress: number }>((props, ref) => {
  const { state } = useRuneState();
  
  return (
    <div className="fixed inset-0 z-0">
      <PortalOverlay />
      <ExploreModal />
      
      {/* We apply the mask here. At full scale, the mask covers the screen */}
      <div ref={ref} className="w-full h-full rune-canvas-mask relative z-0">
        <Canvas
          camera={{ position: [0, 0, 5], fov: 50 }}
          className={state === 'landing' || state === 'fullscale' ? "pointer-events-none" : ""}
          gl={{ antialias: true, alpha: false }}
          dpr={[1, 2]}
          style={{ background: '#000000' }}
        >
          <color attach="background" args={['#000000']} />

          <ambientLight intensity={0.6} />
          <directionalLight position={[8, 10, 5]} intensity={3} color="#fff8e8" />
          <directionalLight position={[-5, -3, -5]} intensity={0.8} color="#d0d8ff" />
          <directionalLight position={[0, 5, -8]} intensity={1.2} color="#ffe0d0" />
          <pointLight position={[0, 0, 3]} intensity={1} color="#ffd700" />

          <Suspense fallback={<Spinner />}>
            <AtomSystem scrollProgress={props.scrollProgress} />
          </Suspense>
          
          <SceneControls />

          {/* Post-processing: Bloom for glowing text labels */}
          <EffectComposer>
            <Bloom
              luminanceThreshold={1.0}
              luminanceSmoothing={0.9}
              intensity={1.2}
              mipmapBlur
            />
          </EffectComposer>
        </Canvas>
      </div>
    </div>
  );
});

HeroCanvas.displayName = 'HeroCanvas';
export default HeroCanvas;
export { BRAND_COLORS };
