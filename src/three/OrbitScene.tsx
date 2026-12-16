import React from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMERA_PRESETS } from '@/types/scene';
import { CameraRig } from './CameraRig';
import { StagingLights } from './StagingLights';
import { DeviceStagePlaceholder } from './DeviceStagePlaceholder';

export const OrbitScene: React.FC = () => {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{
        position: CAMERA_PRESETS.hero.position,
        fov: CAMERA_PRESETS.hero.fov,
        near: 0.05,
        far: 100,
      }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0,
      }}
      className="h-full w-full"
    >
      <color attach="background" args={['#0d0d14']} />
      <StagingLights />
      <DeviceStagePlaceholder />
      <CameraRig />
    </Canvas>
  );
};
