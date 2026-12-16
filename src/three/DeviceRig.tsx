import React, { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { orbitClient } from '@/services/orbitApi';
import { useDeviceStore } from '@/stores/useDeviceStore';
import { useViewportStore } from '@/stores/useViewportStore';
import { CalibrationDeviceMesh } from './CalibrationDeviceMesh';
import { GLBDeviceModel } from './GLBDeviceModel';

const DEG_TO_RAD = Math.PI / 180;

interface DeviceRigProps {
  screenTexture?: THREE.Texture | null;
}

export const DeviceRig: React.FC<DeviceRigProps> = ({ screenTexture = null }) => {
  const groupRef = useRef<THREE.Group>(null);
  const sourceMode = useDeviceStore((s) => s.sourceMode);
  const modelUrl = useDeviceStore((s) => s.modelUrl);
  const setBundledModel = useDeviceStore((s) => s.setBundledModel);

  // Check once on startup whether a verified bundled iPhone 17 Pro GLB has been placed in public/models/
  useEffect(() => {
    let mounted = true;
    void orbitClient.checkBundledAsset('models/iphone-17-pro.glb').then((exists) => {
      if (mounted && exists) {
        setBundledModel('./models/iphone-17-pro.glb', 'iPhone 17 Pro (Bundled GLB)');
      }
    });
    return () => {
      mounted = false;
    };
  }, [setBundledModel]);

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
    <group ref={groupRef} name="orbit-device-rig">
      {sourceMode !== 'calibration' && modelUrl ? (
        <GLBDeviceModel modelUrl={modelUrl} screenTexture={screenTexture} />
      ) : (
        <CalibrationDeviceMesh screenTexture={screenTexture} />
      )}
    </group>
  );
};
