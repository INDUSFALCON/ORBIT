import { useAppStore } from '@/stores/useAppStore';
import { useBackgroundStore } from '@/stores/useBackgroundStore';
import { useDeviceStore } from '@/stores/useDeviceStore';
import { useLightingStore } from '@/stores/useLightingStore';
import { useMaterialsStore } from '@/stores/useMaterialsStore';
import { useMediaStore } from '@/stores/useMediaStore';
import { useTimelineStore } from '@/stores/useTimelineStore';
import { useViewportStore } from '@/stores/useViewportStore';
import { cameraBridge } from '@/three/cameraBridge';
import { createSampleScreenDataUrl } from '@/three/screenTextureUtils';
import {
  PROJECT_SCHEMA_VERSION,
  type LoadedProjectPayload,
  type OrbitProjectManifest,
  type ProjectAssetInputs,
} from '@/types/project';

export function buildProjectManifest(projectId: string): {
  manifest: OrbitProjectManifest;
  assets: ProjectAssetInputs;
} {
  const app = useAppStore.getState();
  const vp = useViewportStore.getState();
  const lt = useLightingStore.getState();
  const mat = useMaterialsStore.getState();
  const bg = useBackgroundStore.getState();
  const md = useMediaStore.getState();
  const dev = useDeviceStore.getState();
  const tl = useTimelineStore.getState();

  const camPose = cameraBridge.getPose();

  const manifest: OrbitProjectManifest = {
    schemaVersion: PROJECT_SCHEMA_VERSION,
    id: projectId,
    name: app.projectName,
    savedAt: new Date().toISOString(),
    scene: {
      deviceTransform: {
        position: [...vp.deviceTransform.position],
        rotationDeg: [...vp.deviceTransform.rotationDeg],
        scale: vp.deviceTransform.scale,
      },
      cameraPose: {
        position: [...camPose.position],
        target: [...camPose.target],
      },
      showGrid: vp.showGrid,
    },
    lighting: {
      preset: lt.preset,
      environmentIntensity: lt.environmentIntensity,
      environmentRotationDeg: lt.environmentRotationDeg,
      keyIntensity: lt.keyIntensity,
      keyAzimuthDeg: lt.keyAzimuthDeg,
      keyElevationDeg: lt.keyElevationDeg,
      keyColor: lt.keyColor,
      fillIntensity: lt.fillIntensity,
      rimIntensity: lt.rimIntensity,
      rimColor: lt.rimColor,
      exposure: lt.exposure,
      shadowIntensity: lt.shadowIntensity,
      shadowSoftness: lt.shadowSoftness,
    },
    materials: {
      preset: mat.preset,
      frameColor: mat.frameColor,
      frameRoughness: mat.frameRoughness,
      frameMetalness: mat.frameMetalness,
      glassReflectivity: mat.glassReflectivity,
      screenBrightness: mat.screenBrightness,
      lensColor: mat.lensColor,
      lensRoughness: mat.lensRoughness,
    },
    background: {
      type: bg.type,
      colorA: bg.colorA,
      colorB: bg.colorB,
      colorC: bg.colorC,
      angleDeg: bg.angleDeg,
      scale: bg.scale,
      offsetX: bg.offsetX,
      offsetY: bg.offsetY,
      darken: bg.darken,
      imageName: bg.imageName,
      hdriName: bg.hdriName,
      hdriBlur: bg.hdriBlur,
      hdriIntensity: bg.hdriIntensity,
    },
    media: {
      kind: md.kind,
      fileName: md.fileName,
      naturalWidth: md.naturalWidth,
      naturalHeight: md.naturalHeight,
      fitMode: md.fitMode,
      scale: md.scale,
      offsetX: md.offsetX,
      offsetY: md.offsetY,
      backgroundColor: md.backgroundColor,
      loop: md.loop,
      inlineDataUrl:
        md.kind === 'image' && md.url?.startsWith('data:') ? md.url : null,
    },
    device: {
      sourceMode: dev.sourceMode,
      modelName: dev.modelName,
      selectedScreenMesh: dev.selectedScreenMesh,
    },
    timeline: {
      duration: tl.duration,
      fps: tl.fps,
      loop: tl.loop,
      syncScreenVideo: tl.syncScreenVideo,
      tracks: structuredClone(tl.tracks),
    },
  };

  const assets: ProjectAssetInputs = {
    screenMediaFilePath: md.filePath ?? (md.url?.startsWith('orbit-media://') ? md.url : null),
    bgImageUrl: bg.imageUrl,
    hdriUrl: bg.hdriUrl,
    customModelUrl: dev.sourceMode === 'custom-glb' ? dev.modelUrl : null,
  };

  return { manifest, assets };
}

export function applyProjectManifest(
  manifest: OrbitProjectManifest,
  resolved: Partial<
    Pick<
      LoadedProjectPayload,
      | 'resolvedMediaUrl'
      | 'resolvedMediaFilePath'
      | 'resolvedBgImageUrl'
      | 'resolvedHdriUrl'
      | 'resolvedModelUrl'
    >
  >,
): void {
  useAppStore.getState().setProjectName(manifest.name || 'Untitled Mockup');

  useViewportStore.setState({
    deviceTransform: manifest.scene.deviceTransform,
    showGrid: manifest.scene.showGrid,
  });
  cameraBridge.setPose(
    manifest.scene.cameraPose.position,
    manifest.scene.cameraPose.target,
  );

  useLightingStore.getState().updateLighting(manifest.lighting);
  useMaterialsStore.getState().updateMaterials(manifest.materials);
  useBackgroundStore.getState().updateBackground({
    ...manifest.background,
    imageUrl: resolved.resolvedBgImageUrl ?? null,
    hdriUrl: resolved.resolvedHdriUrl ?? null,
  });

  const mediaUrl =
    resolved.resolvedMediaUrl ?? manifest.media.inlineDataUrl ?? null;
  if (manifest.media.kind === 'image' && mediaUrl) {
    useMediaStore.getState().setImageMedia({
      url: mediaUrl,
      filePath: resolved.resolvedMediaFilePath ?? null,
      fileName: manifest.media.fileName ?? 'Screenshot.png',
      naturalWidth: manifest.media.naturalWidth,
      naturalHeight: manifest.media.naturalHeight,
    });
  } else if (manifest.media.kind === 'video' && mediaUrl) {
    useMediaStore.getState().setVideoMedia({
      url: mediaUrl,
      filePath: resolved.resolvedMediaFilePath ?? null,
      fileName: manifest.media.fileName ?? 'Video.mp4',
      naturalWidth: manifest.media.naturalWidth,
      naturalHeight: manifest.media.naturalHeight,
      duration: 0,
    });
  } else {
    useMediaStore.getState().clearMedia();
  }
  useMediaStore.setState({
    fitMode: manifest.media.fitMode,
    scale: manifest.media.scale,
    offsetX: manifest.media.offsetX,
    offsetY: manifest.media.offsetY,
    backgroundColor: manifest.media.backgroundColor,
    loop: manifest.media.loop,
  });

  if (manifest.device.sourceMode === 'custom-glb' && resolved.resolvedModelUrl) {
    useDeviceStore
      .getState()
      .setCustomModel(resolved.resolvedModelUrl, manifest.device.modelName);
    if (manifest.device.selectedScreenMesh) {
      useDeviceStore
        .getState()
        .setSelectedScreenMesh(manifest.device.selectedScreenMesh);
    }
  } else {
    useDeviceStore.getState().resetToCalibration();
  }

  useTimelineStore.getState().loadTracksSnapshot({
    duration: manifest.timeline.duration,
    fps: manifest.timeline.fps,
    tracks: structuredClone(manifest.timeline.tracks),
  });
  useTimelineStore.getState().setLoop(manifest.timeline.loop);
  useTimelineStore
    .getState()
    .setSyncScreenVideo(manifest.timeline.syncScreenVideo);
}

export function resetAllStudioStoresForNewProject(): void {
  useAppStore.getState().setProjectName('Untitled Mockup');
  useViewportStore.getState().resetDeviceTransform();
  useViewportStore.getState().resetCamera();
  useLightingStore.getState().resetLighting();
  useMaterialsStore.getState().resetMaterials();
  useBackgroundStore.getState().resetBackground();
  useDeviceStore.getState().resetToCalibration();
  useTimelineStore.getState().loadTracksSnapshot({
    duration: 5,
    fps: 30,
    tracks: {},
  });

  const sampleUrl = createSampleScreenDataUrl();
  if (sampleUrl) {
    useMediaStore.getState().setImageMedia({
      url: sampleUrl,
      filePath: null,
      fileName: 'ORBIT Sample UI.png',
      naturalWidth: 900,
      naturalHeight: 1950,
    });
  } else {
    useMediaStore.getState().clearMedia();
  }
}
