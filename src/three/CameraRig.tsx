import React, { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { CAMERA_PRESETS } from '@/types/scene';
import { useViewportStore } from '@/stores/useViewportStore';
import { cameraBridge } from './cameraBridge';

export const CameraRig: React.FC = () => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const activePreset = useViewportStore((s) => s.activePreset);
  const cameraTransitionId = useViewportStore((s) => s.cameraTransitionId);

  const { camera } = useThree();
  const isTransitioningRef = useRef(false);
  const targetPosRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.hero.position));
  const targetLookRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.hero.target));

  useEffect(() => {
    cameraBridge.register(
      camera as THREE.PerspectiveCamera,
      controlsRef.current,
    );
  }, [camera]);

  useEffect(() => {
    if (cameraTransitionId === 0) return;
    const preset = CAMERA_PRESETS[activePreset];
    targetPosRef.current.set(...preset.position);
    targetLookRef.current.set(...preset.target);
    isTransitioningRef.current = true;
  }, [activePreset, cameraTransitionId]);

  useFrame((_, delta) => {
    if (!isTransitioningRef.current || !controlsRef.current) return;

    const alpha = 1 - Math.exp(-8 * Math.min(delta, 0.05));
    camera.position.lerp(targetPosRef.current, alpha);
    controlsRef.current.target.lerp(targetLookRef.current, alpha);
    controlsRef.current.update();

    const posDist = camera.position.distanceTo(targetPosRef.current);
    const lookDist = controlsRef.current.target.distanceTo(targetLookRef.current);
    if (posDist < 0.005 && lookDist < 0.005) {
      camera.position.copy(targetPosRef.current);
      controlsRef.current.target.copy(targetLookRef.current);
      controlsRef.current.update();
      isTransitioningRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={(instance) => {
        controlsRef.current = instance;
        cameraBridge.register(camera as THREE.PerspectiveCamera, instance);
      }}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={1.1}
      maxDistance={10}
      onStart={() => {
        isTransitioningRef.current = false;
      }}
    />
  );
};
