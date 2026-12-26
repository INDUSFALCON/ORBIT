import React, { useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMERA_PRESETS } from '@/types/scene';
import { BackgroundRig } from './BackgroundRig';
import { CameraRig } from './CameraRig';
import { StagingLights } from './StagingLights';
import { DeviceRig } from './DeviceRig';
import { TimelineSceneSync } from './TimelineSceneSync';
import { exportBridge } from './exportBridge';

const ExportBridgeRegistrar: React.FC = () => {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    exportBridge.register({
      gl,
      scene,
      camera: camera as THREE.PerspectiveCamera,
    });
  }, [gl, scene, camera]);
  return null;
};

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
        alpha: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0,
      }}
      className="h-full w-full"
    >
      <BackgroundRig />
      <StagingLights />
      <DeviceRig />
      <CameraRig />
      <TimelineSceneSync />
      <ExportBridgeRegistrar />
    </Canvas>
  );
};
