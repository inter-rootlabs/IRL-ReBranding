import { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useRuneState } from '../hooks/useRuneState';
import { getStoneNormalMap } from '../lib/stoneNormalMap';

interface AtomNucleusProps {
  /** Future slot: pass a React node to replace the default stone sphere with a GLB model */
  modelOverride?: React.ReactNode;
}

export default function AtomNucleus({ modelOverride }: AtomNucleusProps) {
  const { state, setState, isScenePaused, setIsScenePaused } = useRuneState();
  const meshRef = useRef<THREE.Mesh>(null);
  const [hoveredCore, setHoveredCore] = useState(false);

  const normalMap = useMemo(() => getStoneNormalMap(), []);

  const stoneMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#d8d0c8'),  // Pale warm stone
        roughness: 0.9,
        metalness: 0.02,
        normalMap: normalMap,
        normalScale: new THREE.Vector2(1.2, 1.2),
        emissive: new THREE.Color('#000000'),
        emissiveIntensity: 0,
      }),
    [normalMap]
  );

  // Hover glow feedback
  useFrame(() => {
    if (!stoneMat) return;

    if (hoveredCore && state === 'interact') {
      stoneMat.emissive.lerp(new THREE.Color('#ffffff'), 0.08);
      stoneMat.emissiveIntensity = THREE.MathUtils.lerp(stoneMat.emissiveIntensity, 0.3, 0.08);
    } else {
      stoneMat.emissive.lerp(new THREE.Color('#000000'), 0.08);
      stoneMat.emissiveIntensity = THREE.MathUtils.lerp(stoneMat.emissiveIntensity, 0, 0.08);
    }
  });

  // Cursor handling
  useEffect(() => {
    document.body.style.cursor = (hoveredCore && state === 'interact') ? 'pointer' : 'auto';
  }, [hoveredCore, state]);

  if (modelOverride) {
    return <>{modelOverride}</>;
  }

  return (
    <mesh
      ref={meshRef}
      material={stoneMat}
      onClick={(e) => {
        if (state === 'interact') {
          e.stopPropagation();
          setIsScenePaused(!isScenePaused);
        }
      }}
      onPointerOver={() => setHoveredCore(true)}
      onPointerOut={() => setHoveredCore(false)}
    >
      <sphereGeometry args={[0.6, 32, 32]} />
    </mesh>
  );
}
