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
  };
}

declare global {
  interface Window {
    orbitAPI?: OrbitAPI;
  }
}
