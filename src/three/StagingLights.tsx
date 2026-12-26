import React, { useRef } from 'react';
import { ContactShadows, Environment, Grid, Lightformer } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { LIGHTING_PRESETS } from '@/types/lighting';
import { useLightingStore } from '@/stores/useLightingStore';
import { useViewportStore } from '@/stores/useViewportStore';

const DEG_TO_RAD = Math.PI / 180;

export const StagingLights: React.FC = () => {
  const showGrid = useViewportStore((s) => s.showGrid);
  const preset = useLightingStore((s) => s.preset);
  const environmentIntensity = useLightingStore((s) => s.environmentIntensity);
  const environmentRotationDeg = useLightingStore((s) => s.environmentRotationDeg);
  const shadowIntensity = useLightingStore((s) => s.shadowIntensity);
  const shadowSoftness = useLightingStore((s) => s.shadowSoftness);

  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);

  const { gl, scene } = useThree();
  const presetCfg = LIGHTING_PRESETS[preset];

  useFrame(() => {
    const state = useLightingStore.getState();
    gl.toneMappingExposure = state.exposure;
    scene.environmentIntensity = state.environmentIntensity;

    if (keyLightRef.current) {
      const az = state.keyAzimuthDeg * DEG_TO_RAD;
      const el = state.keyElevationDeg * DEG_TO_RAD;
      const radius = 6.2;
      keyLightRef.current.position.set(
        radius * Math.cos(el) * Math.sin(az),
        radius * Math.sin(el),
        radius * Math.cos(el) * Math.cos(az),
      );
      keyLightRef.current.intensity = state.keyIntensity;
      keyLightRef.current.color.set(state.keyColor);
    }

    if (fillLightRef.current) {
      fillLightRef.current.intensity = state.fillIntensity;
    }

    if (rimLightRef.current) {
      rimLightRef.current.intensity = state.rimIntensity;
      rimLightRef.current.color.set(state.rimColor);
    }
  });

  return (
    <>
      <ambientLight intensity={0.2} />

      {/* Key Light */}
      <directionalLight
        ref={keyLightRef}
        position={[3.5, 4.5, 4.0]}
        intensity={2.1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-camera-left={-2.5}
        shadow-camera-right={2.5}
        shadow-camera-top={2.5}
        shadow-camera-bottom={-2.5}
        shadow-bias={-0.0002}
      />

      {/* Fill Light */}
      <directionalLight
        ref={fillLightRef}
        position={[-3.2, 1.5, 2.5]}
        intensity={0.75}
        color="#d8dcff"
      />

      {/* Rim Light */}
      <directionalLight
        ref={rimLightRef}
        position={[-1.5, 2.5, -3.5]}
        intensity={1.35}
        color="#c084fc"
      />

      {/* Procedural Studio IBL Environment */}
      <Environment
        resolution={256}
        environmentIntensity={environmentIntensity}
        environmentRotation={[0, environmentRotationDeg * DEG_TO_RAD, 0]}
      >
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={3}
            position={[0, 4, -2]}
            scale={[6, 3, 1]}
            color={presetCfg.envTopColor}
          />
          <Lightformer
            form="rect"
            intensity={2.2}
            position={[-4, 1, 1]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[5, 2.5, 1]}
            color={presetCfg.envLeftColor}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            position={[4, 0.5, 1]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[5, 2.5, 1]}
            color={presetCfg.envRightColor}
          />
          <Lightformer
            form="ring"
            intensity={1.2}
            position={[0, -3, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={4}
            color={presetCfg.envBottomColor}
          />
        </group>
      </Environment>

      {/* Floor Contact Shadow Catcher */}
      <ContactShadows
        position={[0, -0.92, 0]}
        opacity={shadowIntensity}
        scale={6}
        blur={shadowSoftness}
        far={2.5}
      />

      {/* Optional Studio Floor Grid */}
      {showGrid && (
        <group name="orbit-floor-grid">
          <Grid
            position={[0, -0.925, 0]}
            args={[14, 14]}
            cellSize={0.25}
            cellThickness={0.5}
            cellColor="#20202e"
            sectionSize={1}
            sectionThickness={1}
            sectionColor="#323248"
            fadeDistance={9}
            fadeStrength={1.5}
            infiniteGrid
          />
        </group>
      )}
    </>
  );
};
