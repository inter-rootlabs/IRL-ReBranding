import { Suspense, useRef, forwardRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useRuneState } from '../hooks/useRuneState';
import ExploreModal from './ExploreModal';

function RuneGeometry({ scrollProgress }: { scrollProgress: number }) {
  const { state, setState, selectedBrand } = useRuneState();
  const groupRef = useRef<THREE.Group>(null);
  const [hoveredCore, setHoveredCore] = useState(false);

  useEffect(() => {
    if (scrollProgress > 0.99 && state === 'landing') {
      setState('fullscale');
      // Transition to interact after a short delay
      setTimeout(() => setState('interact'), 500);
    } else if (scrollProgress <= 0.99 && state !== 'landing') {
      setState('landing');
    }
  }, [scrollProgress, state, setState]);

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

  useFrame(() => {
    if (groupRef.current) {
      // Scale model
      const targetScale = state === 'landing' ? 0.4 + (scrollProgress * 1.1) : 1.5;
      groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
    
    // Lerp towards target colors and intensities
    let targetGlowColor = new THREE.Color('#ffffff');
    let targetEmissiveIntensity = 3;

    if (state === 'transitioning') {
      targetGlowColor = new THREE.Color(selectedBrand === 'sindrok' ? '#00ffff' : '#00ff00');
      targetEmissiveIntensity = 5;
      goldMat.emissive.lerp(targetGlowColor, 0.05);
      goldMat.emissiveIntensity = THREE.MathUtils.lerp(goldMat.emissiveIntensity, 2.5, 0.05);
    } else if (state === 'activated' || state === 'selecting') {
      targetEmissiveIntensity = 1.5; // Dim the core when selection is up
    } else if (hoveredCore && state === 'interact') {
      targetEmissiveIntensity = 6;
    }

    glowMat.color.lerp(targetGlowColor, 0.05);
    glowMat.emissive.lerp(targetGlowColor, 0.05);
    glowMat.emissiveIntensity = THREE.MathUtils.lerp(glowMat.emissiveIntensity, targetEmissiveIntensity, 0.1);
  });

  // Cursor handling
  useEffect(() => {
    document.body.style.cursor = (hoveredCore && state === 'interact') ? 'pointer' : 'auto';
  }, [hoveredCore, state]);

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
      {/* Clickable Glow core */}
      <mesh 
        material={glowMat}
        onClick={(e) => {
          if (state === 'interact') {
            e.stopPropagation();
            setState('activated');
          }
        }}
        onPointerOver={() => setHoveredCore(true)}
        onPointerOut={() => setHoveredCore(false)}
      >
        <sphereGeometry args={[0.3, 32, 32]} />
      </mesh>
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

  return (
    <div 
      className="absolute inset-0 z-50 pointer-events-none transition-opacity duration-1000 ease-in-out"
      style={{
        opacity,
        backgroundColor: selectedBrand === 'sindrok' ? '#00ffff' : selectedBrand === 'skald' ? '#00ff00' : 'transparent',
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
            <RuneGeometry scrollProgress={props.scrollProgress} />
          </Suspense>
          
          <SceneControls />
        </Canvas>
      </div>
    </div>
  );
});

HeroCanvas.displayName = 'HeroCanvas';
export default HeroCanvas;
