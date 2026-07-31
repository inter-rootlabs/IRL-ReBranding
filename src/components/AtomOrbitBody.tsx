import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { getStoneNormalMap } from '../lib/stoneNormalMap';

export interface AtomOrbitBodyProps {
  /** Brand accent hex color */
  color: string;
  /** Text label displayed above the sphere (e.g. "STUDIO", "SKALD", "SINDROK") */
  label: string;
  /** Distance from center of the atom */
  orbitRadius: number;
  /** Rotation speed in radians per second */
  orbitSpeed: number;
  /** Euler rotation [x, y, z] defining the tilt of this orbit plane */
  orbitTiltAxis: [number, number, number];
  /** Slow drift speed for the line itself (radians/sec) */
  ringDriftSpeed?: number;
  /** Future slot: pass a React node to replace the default stone sphere with a GLB model */
  modelOverride?: React.ReactNode;
  /** Pause the rotation when hovered */
  isPaused?: boolean;
}

export default function AtomOrbitBody({
  color,
  label,
  orbitRadius,
  orbitSpeed,
  orbitTiltAxis,
  ringDriftSpeed = 0,
  modelOverride,
  isPaused = false,
}: AtomOrbitBodyProps) {
  const orbitGroupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const normalMap = useMemo(() => getStoneNormalMap(), []);

  // Stone material with brand accent color blended into albedo
  const stoneMat = useMemo(() => {
    const accentColor = new THREE.Color(color);
    const stoneBase = new THREE.Color('#c8c0b8');
    const blended = stoneBase.clone().lerp(accentColor, 0.4);

    return new THREE.MeshStandardMaterial({
      color: blended,
      roughness: 0.85,
      metalness: 0.05,
      normalMap: normalMap,
      normalScale: new THREE.Vector2(1.0, 1.0),
      emissive: accentColor.clone(),
      emissiveIntensity: 0.08,
    });
  }, [color, normalMap]);

  // Animate orbit rotation each frame
  useFrame((_state, delta) => {
    if (!isPaused) {
      if (orbitGroupRef.current) {
        orbitGroupRef.current.rotation.y += orbitSpeed * delta;
      }
      // Subtle ring drift
      if (ringRef.current && ringDriftSpeed) {
        ringRef.current.rotation.z += ringDriftSpeed * delta;
      }
    }
  });

  return (
    // Outer group: tilts the entire orbital plane
    <group rotation={orbitTiltAxis}>
      
      {/* 3D Glowing Line Pathway */}
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[orbitRadius, 0.005, 8, 128]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={1.5}
          toneMapped={false}
        />
      </mesh>

      {/* Inner group: rotates around Y to orbit the sphere */}
      <group ref={orbitGroupRef}>
        {/* Sphere + label positioned at orbit radius */}
        <group position={[orbitRadius, 0, 0]}>
          {modelOverride ? (
            <>{modelOverride}</>
          ) : (
            <mesh 
              material={stoneMat}
              onClick={(e) => {
                e.stopPropagation();
                const lowerLabel = label.toLowerCase();
                if (lowerLabel === 'sindrok') {
                  window.location.href = 'https://inter-rootlabs.tech/developers.html';
                } else if (lowerLabel === 'kenaz') {
                  window.location.href = 'https://inter-rootlabs.tech/studio.html';
                } else {
                  window.location.href = `/${lowerLabel}.html`;
                }
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <sphereGeometry args={[0.25, 32, 32]} />
            </mesh>
          )}

          {/* Glowing text label — Billboard keeps it always facing the camera */}
          <Billboard follow={true} lockX={false} lockY={false} lockZ={false}>
            <Text
              position={[0, 0.45, 0]}
              fontSize={0.15}
              anchorX="center"
              anchorY="bottom"
              letterSpacing={0.12}
              fontWeight="bold"
            >
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={2.5}
                toneMapped={false}
              />
              {label}
            </Text>
          </Billboard>
        </group>
      </group>
    </group>
  );
}
