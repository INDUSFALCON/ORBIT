import React, { useEffect, useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SCREEN_ASPECT_RATIO } from '@/types/media';
import { useMaterialsStore } from '@/stores/useMaterialsStore';
import { useMediaStore } from '@/stores/useMediaStore';
import { createRoundedScreenGeometry } from './screenGeometry';
import {
  computeMediaUvScale,
  createScreenShaderMaterial,
} from './screenTextureUtils';

interface CalibrationDeviceMeshProps {
  screenTexture: THREE.Texture | null;
}

/**
 * Physically proportioned iPhone 17 Pro calibration rig (~71.5 x 149.6 x 8.25 mm)
 * with separated frame, buttons, camera lenses, front glass, and UV-clean screen mesh.
 */
export const CalibrationDeviceMesh: React.FC<CalibrationDeviceMeshProps> = ({
  screenTexture,
}) => {
  const frameColor = useMaterialsStore((s) => s.frameColor);
  const frameRoughness = useMaterialsStore((s) => s.frameRoughness);
  const frameMetalness = useMaterialsStore((s) => s.frameMetalness);
  const glassReflectivity = useMaterialsStore((s) => s.glassReflectivity);
  const lensColor = useMaterialsStore((s) => s.lensColor);
  const lensRoughness = useMaterialsStore((s) => s.lensRoughness);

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
    const materials = useMaterialsStore.getState();
    const mediaAspect =
      media.naturalHeight > 0
        ? media.naturalWidth / media.naturalHeight
        : SCREEN_ASPECT_RATIO;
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
    screenMaterial.uniforms.uBrightness.value = materials.screenBrightness;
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
          color={frameColor}
          metalness={frameMetalness}
          roughness={frameRoughness}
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
        <meshStandardMaterial
          color={frameColor}
          metalness={frameMetalness}
          roughness={Math.max(0.05, frameRoughness - 0.03)}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.008, 0.105, 0.022]}
        radius={0.003}
        smoothness={3}
        position={[0.357, -0.21, 0]}
        castShadow
      >
        <meshStandardMaterial
          color={frameColor}
          metalness={frameMetalness}
          roughness={frameRoughness + 0.04}
        />
      </RoundedBox>

      {/* Action & Volume Buttons (Left Edge) */}
      <RoundedBox
        args={[0.012, 0.055, 0.022]}
        radius={0.004}
        smoothness={3}
        position={[-0.359, 0.34, 0]}
        castShadow
      >
        <meshStandardMaterial
          color={frameColor}
          metalness={frameMetalness}
          roughness={Math.max(0.05, frameRoughness - 0.03)}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.012, 0.095, 0.022]}
        radius={0.004}
        smoothness={3}
        position={[-0.359, 0.19, 0]}
        castShadow
      >
        <meshStandardMaterial
          color={frameColor}
          metalness={frameMetalness}
          roughness={Math.max(0.05, frameRoughness - 0.03)}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.012, 0.095, 0.022]}
        radius={0.004}
        smoothness={3}
        position={[-0.359, 0.06, 0]}
        castShadow
      >
        <meshStandardMaterial
          color={frameColor}
          metalness={frameMetalness}
          roughness={Math.max(0.05, frameRoughness - 0.03)}
        />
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

      {/* Active Screen Surface */}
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

      {/* Front Protective Glass Reflection Layer */}
      <RoundedBox
        args={[0.69, 1.468, 0.002]}
        radius={0.052}
        smoothness={6}
        position={[0, 0, 0.0442]}
      >
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={glassReflectivity}
          roughness={0.04}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMapIntensity={1.6}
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
        <meshStandardMaterial
          color={frameColor}
          metalness={frameMetalness * 0.35}
          roughness={Math.min(0.9, frameRoughness + 0.25)}
        />
      </RoundedBox>

      {/* Rear Camera Housing Plateau */}
      <RoundedBox
        args={[0.315, 0.315, 0.022]}
        radius={0.046}
        smoothness={6}
        position={[-0.155, 0.535, -0.05]}
        castShadow
      >
        <meshStandardMaterial
          color={frameColor}
          metalness={frameMetalness * 0.85}
          roughness={frameRoughness}
        />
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
            <meshStandardMaterial
              color={frameColor}
              metalness={Math.min(1, frameMetalness + 0.05)}
              roughness={Math.max(0.05, frameRoughness - 0.06)}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.004]}>
            <cylinderGeometry args={[0.044, 0.044, 0.012, 32]} />
            <meshPhysicalMaterial
              color={lensColor}
              metalness={0.18}
              roughness={lensRoughness}
              clearcoat={1}
              clearcoatRoughness={0.02}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};
