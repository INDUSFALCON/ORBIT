import React, { useEffect, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { SCREEN_ASPECT_RATIO } from '@/types/media';
import { useDeviceStore } from '@/stores/useDeviceStore';
import { useMaterialsStore } from '@/stores/useMaterialsStore';
import { useMediaStore } from '@/stores/useMediaStore';
import { disposeObject3D } from './screenGeometry';
import {
  computeMediaUvScale,
  createScreenShaderMaterial,
} from './screenTextureUtils';

interface GLBDeviceModelProps {
  modelUrl: string;
  screenTexture: THREE.Texture | null;
}

const TARGET_DEVICE_HEIGHT = 1.496;
const SCREEN_NAME_PATTERN = /(screen|display|oled|lcd|wallpaper|ui)/i;

export const GLBDeviceModel: React.FC<GLBDeviceModelProps> = ({
  modelUrl,
  screenTexture,
}) => {
  const [loadedScene, setLoadedScene] = useState<THREE.Group | null>(null);
  const selectedScreenMesh = useDeviceStore((s) => s.selectedScreenMesh);
  const setModelLoadedMetadata = useDeviceStore((s) => s.setModelLoadedMetadata);
  const setModelError = useDeviceStore((s) => s.setModelError);

  const originalMaterials = useMemo(
    () => new Map<THREE.Mesh, THREE.Material | THREE.Material[]>(),
    [loadedScene],
  );

  const screenMaterial = useMemo(() => createScreenShaderMaterial(), []);

  useEffect(() => {
    return () => {
      screenMaterial.dispose();
    };
  }, [screenMaterial]);

  useFrame(() => {
    const media = useMediaStore.getState();
    const materials = useMaterialsStore.getState();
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
    screenMaterial.uniforms.uBrightness.value = materials.screenBrightness;
  });

  useEffect(() => {
    let cancelled = false;
    let currentScene: THREE.Group | null = null;

    const loader = new GLTFLoader();

    loader.load(
      modelUrl,
      (gltf) => {
        if (cancelled) {
          disposeObject3D(gltf.scene);
          return;
        }

        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z, 1e-5);
        const scale = TARGET_DEVICE_HEIGHT / maxDim;

        const normalizedGroup = new THREE.Group();
        normalizedGroup.name = 'orbit-glb-normalized-root';
        root.scale.setScalar(scale);
        root.position.set(
          -center.x * scale,
          -center.y * scale,
          -center.z * scale,
        );
        normalizedGroup.add(root);

        const meshNames: string[] = [];
        let autoScreen: string | null = null;

        normalizedGroup.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            const meshName = obj.name || `Mesh_${meshNames.length + 1}`;
            obj.name = meshName;
            meshNames.push(meshName);
            if (!autoScreen && SCREEN_NAME_PATTERN.test(meshName)) {
              autoScreen = meshName;
            }
          }
        });

        currentScene = normalizedGroup;
        setLoadedScene(normalizedGroup);
        setModelLoadedMetadata(meshNames, autoScreen);
      },
      undefined,
      (err) => {
        if (cancelled) return;
        const message =
          err instanceof Error ? err.message : 'Failed to load 3D GLB/GLTF file.';
        setModelError(message);
      },
    );

    return () => {
      cancelled = true;
      if (currentScene) {
        const exclude = new Set<THREE.Texture>();
        if (screenTexture) exclude.add(screenTexture);
        disposeObject3D(currentScene, exclude);
      }
    };
  }, [modelUrl, setModelError, setModelLoadedMetadata]);

  // Bind screen shader material onto whichever mesh the user selected as the display surface
  useEffect(() => {
    if (!loadedScene) return;

    loadedScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      if (!originalMaterials.has(obj)) {
        originalMaterials.set(obj, obj.material);
      }

      if (selectedScreenMesh && obj.name === selectedScreenMesh && screenTexture) {
        obj.material = screenMaterial;
      } else {
        const original = originalMaterials.get(obj);
        if (original) obj.material = original;
      }
    });
  }, [loadedScene, originalMaterials, screenMaterial, selectedScreenMesh, screenTexture]);

  if (!loadedScene) return null;

  return <primitive object={loadedScene} />;
};
