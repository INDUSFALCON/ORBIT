import type { FpsOption, TrackMap } from './animation';
import type { BackgroundSettings } from './background';
import type { LightingSettings } from './lighting';
import type { MaterialSettings } from './materials';
import type { MediaFitMode, MediaKind } from './media';
import type { DeviceTransform, Vec3 } from './scene';

export const PROJECT_SCHEMA_VERSION = 1;

export interface OrbitProjectManifest {
  schemaVersion: number;
  id: string;
  name: string;
  savedAt: string;
  scene: {
    deviceTransform: DeviceTransform;
    cameraPose: {
      position: Vec3;
      target: Vec3;
    };
    showGrid: boolean;
  };
  lighting: LightingSettings;
  materials: MaterialSettings;
  background: Omit<BackgroundSettings, 'imageUrl' | 'hdriUrl'> & {
    imageAssetName?: string | null;
    hdriAssetName?: string | null;
  };
  media: {
    kind: MediaKind;
    fileName: string | null;
    naturalWidth: number;
    naturalHeight: number;
    fitMode: MediaFitMode;
    scale: number;
    offsetX: number;
    offsetY: number;
    backgroundColor: string;
    loop: boolean;
    assetName?: string | null;
    inlineDataUrl?: string | null;
  };
  device: {
    sourceMode: 'calibration' | 'bundled-glb' | 'custom-glb';
    modelName: string;
    selectedScreenMesh: string | null;
    modelAssetName?: string | null;
  };
  timeline: {
    duration: number;
    fps: FpsOption;
    loop: boolean;
    syncScreenVideo: boolean;
    tracks: TrackMap;
  };
}

export interface ProjectAssetInputs {
  screenMediaFilePath?: string | null;
  bgImageUrl?: string | null;
  hdriUrl?: string | null;
  customModelUrl?: string | null;
}

export interface LoadedProjectPayload {
  filePath: string;
  manifest: OrbitProjectManifest;
  resolvedMediaUrl: string | null;
  resolvedMediaFilePath: string | null;
  resolvedBgImageUrl: string | null;
  resolvedHdriUrl: string | null;
  resolvedModelUrl: string | null;
}

export interface RecentProjectEntry {
  id: string;
  name: string;
  filePath: string;
  savedAt: string;
}

export interface AutosavePayload {
  savedAt: string;
  filePath: string | null;
  manifest: OrbitProjectManifest;
  mediaFilePath: string | null;
}
