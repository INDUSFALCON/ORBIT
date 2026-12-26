import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { SCREEN_ASPECT_RATIO } from '@/types/media';
import { useDeviceStore, type DeviceMeshEntry } from '@/stores/useDeviceStore';
import { useMaterialsStore } from '@/stores/useMaterialsStore';
import { useMediaStore } from '@/stores/useMediaStore';
import {
  createPlanarScreenGeometry,
  getMaterialName,
  getUvBounds,
  scoreScreenCandidate,
} from './glbScreenUtils';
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

export const GLBDeviceModel: React.FC<GLBDeviceModelProps> = ({
  modelUrl,
  screenTexture,
}) => {
  const [loadedScene, setLoadedScene] = useState<THREE.Group | null>(null);
  const selectedScreenMesh = useDeviceStore((s) => s.selectedScreenMesh);
  const isPickingScreenMesh = useDeviceStore((s) => s.isPickingScreenMesh);
  const screenUvMode = useDeviceStore((s) => s.screenUvMode);
  const setModelLoadedMetadata = useDeviceStore((s) => s.setModelLoadedMetadata);
  const setSelectedScreenMesh = useDeviceStore((s) => s.setSelectedScreenMesh);
  const setModelError = useDeviceStore((s) => s.setModelError);

  const originalMaterials = useMemo(
    () => new Map<THREE.Mesh, THREE.Material | THREE.Material[]>(),
    [loadedScene],
  );
  const originalGeometries = useMemo(
    () => new Map<THREE.Mesh, THREE.BufferGeometry>(),
    [loadedScene],
  );
  const meshRootMatrices = useMemo(
    () => new Map<THREE.Mesh, THREE.Matrix4>(),
    [loadedScene],
  );
  const screenAspectRef = useRef<number>(SCREEN_ASPECT_RATIO);

  const screenMaterial = useMemo(() => createScreenShaderMaterial(), []);

  useEffect(() => {
    return () => {
      screenMaterial.dispose();
    };
  }, [screenMaterial]);

  useFrame(() => {
    const media = useMediaStore.getState();
    const materials = useMaterialsStore.getState();
    const device = useDeviceStore.getState();
    const mediaAspect =
      media.naturalHeight > 0
        ? media.naturalWidth / media.naturalHeight
        : screenAspectRef.current;
    const [sx, sy] = computeMediaUvScale(
      screenAspectRef.current,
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
    screenMaterial.uniforms.uFlipX.value = device.screenFlipX ? 1.0 : 0.0;
    screenMaterial.uniforms.uFlipY.value = device.screenFlipY ? 1.0 : 0.0;
    screenMaterial.uniforms.uRotate90.value = device.screenRotate90 ? 1.0 : 0.0;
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
        normalizedGroup.updateMatrixWorld(true);

        const entries: DeviceMeshEntry[] = [];
        let bestId: string | null = null;
        let bestScore = 15;
        let meshIdx = 0;

        const meshBox = new THREE.Box3();
        const meshSize = new THREE.Vector3();

        normalizedGroup.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            meshIdx += 1;
            obj.castShadow = true;
            obj.receiveShadow = true;

            const rawName = obj.name?.trim() || `Mesh_${meshIdx}`;
            const uniqueId = `${rawName}__${meshIdx}`;
            const matName = getMaterialName(obj.material);
            obj.userData.orbitMeshId = uniqueId;

            meshBox.setFromObject(obj);
            meshBox.getSize(meshSize);

            entries.push({
              id: uniqueId,
              label: rawName,
              materialName: matName,
            });

            const score = scoreScreenCandidate(obj, rawName, matName, meshSize);
            if (score > bestScore) {
              bestScore = score;
              bestId = uniqueId;
            }
          }
        });

        currentScene = normalizedGroup;
        setLoadedScene(normalizedGroup);
        setModelLoadedMetadata(entries, bestId);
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

  useEffect(() => {
    if (!loadedScene) return;

    loadedScene.updateMatrixWorld(true);
    const invRoot = new THREE.Matrix4().copy(loadedScene.matrixWorld).invert();
    const createdGeoms: THREE.BufferGeometry[] = [];
    screenAspectRef.current = SCREEN_ASPECT_RATIO;

    loadedScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      if (!originalMaterials.has(obj)) {
        originalMaterials.set(obj, obj.material);
      }
      if (!originalGeometries.has(obj)) {
        originalGeometries.set(obj, obj.geometry);
      }
      if (!meshRootMatrices.has(obj)) {
        meshRootMatrices.set(
          obj,
          new THREE.Matrix4().multiplyMatrices(invRoot, obj.matrixWorld),
        );
      }

      const meshId = obj.userData.orbitMeshId as string | undefined;
      const origGeom = originalGeometries.get(obj)!;
      const origMat = originalMaterials.get(obj)!;

      if (selectedScreenMesh && meshId === selectedScreenMesh) {
        obj.material = screenMaterial;

        const meshMatrix = meshRootMatrices.get(obj) ?? new THREE.Matrix4();
        const uvBounds = getUvBounds(origGeom);
        const needsPlanarAuto =
          !uvBounds.hasUv ||
          uvBounds.uSpan < 0.85 ||
          uvBounds.vSpan < 0.85 ||
          uvBounds.minU < -0.05 ||
          uvBounds.maxU > 1.05 ||
          uvBounds.minV < -0.05 ||
          uvBounds.maxV > 1.05;

        const { geometry: planarGeom, aspect } = createPlanarScreenGeometry(
          origGeom,
          meshMatrix,
        );
        screenAspectRef.current = aspect;

        if (
          screenUvMode === 'planar' ||
          (screenUvMode === 'auto' && needsPlanarAuto)
        ) {
          createdGeoms.push(planarGeom);
          obj.geometry = planarGeom;
        } else {
          planarGeom.dispose();
          obj.geometry = origGeom;
        }
      } else {
        obj.material = origMat;
        obj.geometry = origGeom;
      }
    });

    return () => {
      for (const g of createdGeoms) {
        g.dispose();
      }
    };
  }, [
    loadedScene,
    meshRootMatrices,
    originalGeometries,
    originalMaterials,
    screenMaterial,
    screenUvMode,
    selectedScreenMesh,
  ]);

  if (!loadedScene) return null;

  const handlePointerClick = (e: ThreeEvent<MouseEvent>) => {
    if (!isPickingScreenMesh) return;
    e.stopPropagation();
    const hitId = e.object?.userData?.orbitMeshId as string | undefined;
    if (hitId) {
      setSelectedScreenMesh(hitId);
    }
  };

  return <primitive object={loadedScene} onClick={handlePointerClick} />;
};
