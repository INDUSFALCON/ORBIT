import React, { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { orbitClient } from '@/services/orbitApi';
import { useDeviceStore } from '@/stores/useDeviceStore';
import { useMediaStore } from '@/stores/useMediaStore';
import { useViewportStore } from '@/stores/useViewportStore';
import { CalibrationDeviceMesh } from './CalibrationDeviceMesh';
import { GLBDeviceModel } from './GLBDeviceModel';
import { createSampleScreenDataUrl } from './screenTextureUtils';
import { useScreenTexture } from './useScreenTexture';

const DEG_TO_RAD = Math.PI / 180;

export const DeviceRig: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const sourceMode = useDeviceStore((s) => s.sourceMode);
  const modelUrl = useDeviceStore((s) => s.modelUrl);
  const setBundledModel = useDeviceStore((s) => s.setBundledModel);

  const { texture: screenTexture } = useScreenTexture();

  // Populate crisp sample UI on first launch if no media is loaded yet
  useEffect(() => {
    const mediaState = useMediaStore.getState();
    if (mediaState.kind === 'none') {
      const sampleUrl = createSampleScreenDataUrl();
      if (sampleUrl) {
        mediaState.setImageMedia({
          url: sampleUrl,
          filePath: null,
          fileName: 'ORBIT Sample UI.png',
          naturalWidth: 900,
          naturalHeight: 1950,
        });
      }
    }
  }, []);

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
