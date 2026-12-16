import React, { useEffect, useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SCREEN_ASPECT_RATIO } from '@/types/media';
import { useMediaStore } from '@/stores/useMediaStore';
import { createRoundedScreenGeometry } from './screenGeometry';
import {
  computeMediaUvScale,
  createScreenShaderMaterial,
} from './screenTextureUtils';

interface CalibrationDeviceMeshProps {
  screenTexture: THREE.Texture | null;
  screenBrightness?: number;
}

/**
 * Physically proportioned iPhone 17 Pro calibration rig (~71.5 x 149.6 x 8.25 mm)
 * with separated frame, buttons, camera lenses, front glass, and UV-clean screen mesh.
 * Used when no verified external GLB asset is loaded.
 */
export const CalibrationDeviceMesh: React.FC<CalibrationDeviceMeshProps> = ({
  screenTexture,
  screenBrightness = 1,
}) => {
  const screenGeometry = useMemo(
    () => createRoundedScreenGeometry(0.658, 1.434, 0.048, 16),
    [],
  );

  const screenMaterial = useMemo(() => createScreenShaderMaterial(), []);

  useEffect(() => {
    return () => {
      screenGeometry.dispose();
    };
  }, [screenGeometry]);

  useEffect(() => {
    return () => {
      screenMaterial.dispose();
    };
  }, [screenMaterial]);

  useFrame(() => {
    const media = useMediaStore.getState();
    const mediaAspect =
      media.naturalHeight > 0 ? media.naturalWidth / media.naturalHeight : SCREEN_ASPECT_RATIO;
    const [sx, sy] = computeMediaUvScale(
      SCREEN_ASPECT_RATIO,
      mediaAspect,
      media.fitMode,
      media.scale,
    );

    screenMaterial.uniforms.uMap.value = screenTexture;
    screenMaterial.uniforms.uHasMap.value = screenTexture ? 1.0 : 0.0;
    screenMaterial.uniforms.uScale.value.set(sx, sy);
    screenMaterial.uniforms.uOffset.value.set(media.offsetX, media.offsetY);
    screenMaterial.uniforms.uBgColor.value.set(media.backgroundColor);
    screenMaterial.uniforms.uBrightness.value = screenBrightness;
  });

  return (
    <group name="orbit-calibration-chassis">
      {/* Main Brushed Titanium Frame */}
      <RoundedBox
        args={[0.715, 1.496, 0.082]}
        radius={0.041}
        smoothness={8}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#2c2c34"
          metalness={0.88}
          roughness={0.26}
        />
      </RoundedBox>

      {/* Side Power & Camera Control Buttons (Right Edge) */}
      <RoundedBox
        args={[0.012, 0.145, 0.024]}
        radius={0.004}
        smoothness={3}
        position={[0.359, 0.15, 0]}
        castShadow
      >
        <meshStandardMaterial color="#363640" metalness={0.9} roughness={0.24} />
      </RoundedBox>
      <RoundedBox
        args={[0.008, 0.105, 0.022]}
        radius={0.003}
        smoothness={3}
        position={[0.357, -0.21, 0]}
        castShadow
      >
        <meshStandardMaterial color="#25252d" metalness={0.85} roughness={0.3} />
      </RoundedBox>

      {/* Action & Volume Buttons (Left Edge) */}
      <RoundedBox
        args={[0.012, 0.055, 0.022]}
        radius={0.004}
        smoothness={3}
        position={[-0.359, 0.34, 0]}
        castShadow
      >
        <meshStandardMaterial color="#363640" metalness={0.9} roughness={0.24} />
      </RoundedBox>
      <RoundedBox
        args={[0.012, 0.095, 0.022]}
        radius={0.004}
        smoothness={3}
        position={[-0.359, 0.19, 0]}
        castShadow
      >
        <meshStandardMaterial color="#363640" metalness={0.9} roughness={0.24} />
      </RoundedBox>
      <RoundedBox
        args={[0.012, 0.095, 0.022]}
        radius={0.004}
        smoothness={3}
        position={[-0.359, 0.06, 0]}
        castShadow
      >
        <meshStandardMaterial color="#363640" metalness={0.9} roughness={0.24} />
      </RoundedBox>

      {/* Front Display Bezel */}
      <RoundedBox
        args={[0.688, 1.466, 0.004]}
        radius={0.052}
        smoothness={6}
        position={[0, 0, 0.04]}
      >
        <meshStandardMaterial color="#050507" metalness={0.1} roughness={0.25} />
      </RoundedBox>

      {/* Active Screen Surface (clean [0..1] UVs + custom fit/crop/alpha shader) */}
      <mesh
        name="ORBIT_Screen"
        geometry={screenGeometry}
        material={screenMaterial}
        position={[0, 0, 0.0426]}
      />

      {/* Dynamic Island Pill */}
      <RoundedBox
        args={[0.165, 0.042, 0.002]}
        radius={0.018}
        smoothness={6}
        position={[0, 0.652, 0.0434]}
      >
        <meshStandardMaterial color="#020203" roughness={0.15} metalness={0.1} />
      </RoundedBox>

      {/* Subtle Front Protective Glass Reflection Layer */}
      <RoundedBox
        args={[0.69, 1.468, 0.002]}
        radius={0.052}
        smoothness={6}
        position={[0, 0, 0.0442]}
      >
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.06}
          roughness={0.04}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.04}
          depthWrite={false}
        />
      </RoundedBox>

      {/* Rear Frosted Glass Backplate */}
      <RoundedBox
        args={[0.688, 1.466, 0.004]}
        radius={0.052}
        smoothness={6}
        position={[0, 0, -0.04]}
        receiveShadow
      >
        <meshStandardMaterial color="#1f1f27" metalness={0.22} roughness={0.55} />
      </RoundedBox>

      {/* Rear Camera Housing Plateau */}
      <RoundedBox
        args={[0.315, 0.315, 0.022]}
        radius={0.046}
        smoothness={6}
        position={[-0.155, 0.535, -0.05]}
        castShadow
      >
        <meshStandardMaterial color="#25252e" metalness={0.78} roughness={0.28} />
      </RoundedBox>

      {/* Triple Camera Lenses */}
      {[
        [-0.225, 0.605],
        [-0.225, 0.465],
        [-0.088, 0.535],
      ].map(([cx, cy], idx) => (
        <group key={idx} position={[cx, cy, -0.062]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.058, 0.058, 0.014, 32]} />
            <meshStandardMaterial color="#343440" metalness={0.92} roughness={0.18} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.004]}>
            <cylinderGeometry args={[0.044, 0.044, 0.012, 32]} />
            <meshPhysicalMaterial
              color="#070914"
              metalness={0.15}
              roughness={0.04}
              clearcoat={1}
              clearcoatRoughness={0.02}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};
