import type {
  AutosavePayload,
  LoadedProjectPayload,
  OrbitProjectManifest,
  ProjectAssetInputs,
  RecentProjectEntry,
} from './project';

export interface AppInfo {
  name: string;
  version: string;
  electronVersion: string;
  platform: string;
  isPackaged: boolean;
}

export interface WindowStatePayload {
  isMaximized: boolean;
}

export type MediaDialogKind = 'model' | 'image' | 'video' | 'hdri';

export interface SelectedMediaFile {
  filePath: string;
  mediaUrl: string;
  fileName: string;
  extension: string;
  sizeBytes: number;
}

export interface SaveImagePayload {
  defaultFileName: string;
  format: 'png' | 'jpg';
  bytes: Uint8Array;
}

export interface FfmpegStatus {
  available: boolean;
  source: 'bundled' | 'system' | 'none';
  version: string | null;
}

export interface StartVideoExportPayload {
  outputPath: string;
  width: number;
  height: number;
  fps: 24 | 30 | 60;
  totalFrames: number;
}

export interface VideoExportResult {
  outputPath: string;
  sizeBytes: number;
}

export interface OrbitAPI {
  app: {
    getInfo: () => Promise<AppInfo>;
  };
  window: {
    minimize: () => Promise<void>;
    toggleMaximize: () => Promise<WindowStatePayload>;
    close: () => Promise<void>;
    isMaximized: () => Promise<boolean>;
    onMaximizedChange: (callback: (isMaximized: boolean) => void) => () => void;
  };
  media: {
    openDialog: (kind: MediaDialogKind) => Promise<SelectedMediaFile | null>;
    checkBundledAsset: (relativePath: string) => Promise<boolean>;
  };
  export: {
    saveImage: (payload: SaveImagePayload) => Promise<string | null>;
    checkFfmpeg: () => Promise<FfmpegStatus>;
    selectVideoPath: (defaultFileName: string) => Promise<string | null>;
    startVideo: (payload: StartVideoExportPayload) => Promise<void>;
    writeVideoFrame: (rgbaBytes: Uint8Array) => Promise<void>;
    finishVideo: () => Promise<VideoExportResult>;
    cancelVideo: () => Promise<void>;
  };
  project: {
    save: (payload: {
      targetPath: string | null;
      manifest: OrbitProjectManifest;
      assets: ProjectAssetInputs;
    }) => Promise<string | null>;
    saveAs: (payload: {
      manifest: OrbitProjectManifest;
      assets: ProjectAssetInputs;
    }) => Promise<string | null>;
    openDialog: () => Promise<LoadedProjectPayload | null>;
    openPath: (filePath: string) => Promise<LoadedProjectPayload>;
    getRecent: () => Promise<RecentProjectEntry[]>;
    writeAutosave: (payload: AutosavePayload) => Promise<void>;
    readAutosave: () => Promise<{
      payload: AutosavePayload;
      resolvedMediaUrl: string | null;
    } | null>;
    clearAutosave: () => Promise<void>;
  };
}

declare global {
  interface Window {
    orbitAPI?: OrbitAPI;
  }
}
