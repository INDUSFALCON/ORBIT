import React, { useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useViewportStore } from '@/stores/useViewportStore';

const DEG_TO_RAD = Math.PI / 180;

/**
 * Milestone 2 calibration proxy matching iPhone 17 Pro proportions (~71.5 x 149.6 x 8.25 mm).
 * Replaced in Milestone 3 by the license-verified iPhone 17 Pro GLB asset.
 */
export const DeviceStagePlaceholder: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;
    const { position, rotationDeg, scale } =
      useViewportStore.getState().deviceTransform;

    group.position.set(position[0], position[1], position[2]);
    group.rotation.set(
      rotationDeg[0] * DEG_TO_RAD,
      rotationDeg[1] * DEG_TO_RAD,
      rotationDeg[2] * DEG_TO_RAD,
    );
    group.scale.setScalar(scale);
  });

  return (
    <group ref={groupRef} name="device-calibration-proxy">
      {/* Titanium Chassis Proxy */}
      <RoundedBox
        args={[0.715, 1.496, 0.082]}
        radius={0.04}
        smoothness={6}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#2b2b34"
          metalness={0.85}
          roughness={0.28}
        />
      </RoundedBox>

      {/* Front Display Plane Proxy */}
      <RoundedBox
        args={[0.665, 1.445, 0.006]}
        radius={0.028}
        smoothness={4}
        position={[0, 0, 0.041]}
      >
        <meshPhysicalMaterial
          color="#09090d"
          roughness={0.08}
          metalness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.05}
        />
      </RoundedBox>

      {/* Dynamic Island Pill Marker */}
      <RoundedBox
        args={[0.17, 0.042, 0.003]}
        radius={0.015}
        smoothness={4}
        position={[0, 0.655, 0.044]}
      >
        <meshStandardMaterial color="#020203" roughness={0.2} />
      </RoundedBox>

      {/* Rear Camera Housing Silhouette */}
      <RoundedBox
        args={[0.31, 0.31, 0.02]}
        radius={0.04}
        smoothness={4}
        position={[-0.16, 0.54, -0.048]}
        castShadow
      >
        <meshStandardMaterial
          color="#23232b"
          metalness={0.8}
          roughness={0.22}
        />
      </RoundedBox>
    </group>
  );
};
