import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron';
import type {
  AppInfo,
  FfmpegStatus,
  MediaDialogKind,
  OrbitAPI,
  SaveImagePayload,
  SelectedMediaFile,
  StartVideoExportPayload,
  VideoExportResult,
  WindowStatePayload,
} from '../src/types/ipc';
import type {
  AutosavePayload,
  LoadedProjectPayload,
  OrbitProjectManifest,
  ProjectAssetInputs,
  RecentProjectEntry,
} from '../src/types/project';

const CHANNELS = {
  APP_GET_INFO: 'orbit:app:get-info',
  WINDOW_MINIMIZE: 'orbit:window:minimize',
  WINDOW_TOGGLE_MAXIMIZE: 'orbit:window:toggle-maximize',
  WINDOW_CLOSE: 'orbit:window:close',
  WINDOW_IS_MAXIMIZED: 'orbit:window:is-maximized',
  WINDOW_MAXIMIZED_CHANGED: 'orbit:window:maximized-changed',
  MEDIA_OPEN_DIALOG: 'orbit:media:open-dialog',
  MEDIA_CHECK_BUNDLED_ASSET: 'orbit:media:check-bundled-asset',
  EXPORT_SAVE_IMAGE: 'orbit:export:save-image',
  EXPORT_CHECK_FFMPEG: 'orbit:export:check-ffmpeg',
  EXPORT_SELECT_VIDEO_PATH: 'orbit:export:select-video-path',
  EXPORT_START_VIDEO: 'orbit:export:start-video',
  EXPORT_WRITE_VIDEO_FRAME: 'orbit:export:write-video-frame',
  EXPORT_FINISH_VIDEO: 'orbit:export:finish-video',
  EXPORT_CANCEL_VIDEO: 'orbit:export:cancel-video',
  PROJECT_SAVE: 'orbit:project:save',
  PROJECT_SAVE_AS: 'orbit:project:save-as',
  PROJECT_OPEN_DIALOG: 'orbit:project:open-dialog',
  PROJECT_OPEN_PATH: 'orbit:project:open-path',
  PROJECT_GET_RECENT: 'orbit:project:get-recent',
  PROJECT_WRITE_AUTOSAVE: 'orbit:project:write-autosave',
  PROJECT_READ_AUTOSAVE: 'orbit:project:read-autosave',
  PROJECT_CLEAR_AUTOSAVE: 'orbit:project:clear-autosave',
} as const;

const orbitAPI: OrbitAPI = Object.freeze({
  app: Object.freeze({
    getInfo: (): Promise<AppInfo> => ipcRenderer.invoke(CHANNELS.APP_GET_INFO),
  }),
  window: Object.freeze({
    minimize: (): Promise<void> => ipcRenderer.invoke(CHANNELS.WINDOW_MINIMIZE),
    toggleMaximize: (): Promise<WindowStatePayload> =>
      ipcRenderer.invoke(CHANNELS.WINDOW_TOGGLE_MAXIMIZE),
    close: (): Promise<void> => ipcRenderer.invoke(CHANNELS.WINDOW_CLOSE),
    isMaximized: (): Promise<boolean> => ipcRenderer.invoke(CHANNELS.WINDOW_IS_MAXIMIZED),
    onMaximizedChange: (callback: (isMaximized: boolean) => void): (() => void) => {
      const listener = (_event: IpcRendererEvent, isMaximized: boolean) => {
        callback(Boolean(isMaximized));
      };
      ipcRenderer.on(CHANNELS.WINDOW_MAXIMIZED_CHANGED, listener);
      return () => {
        ipcRenderer.removeListener(CHANNELS.WINDOW_MAXIMIZED_CHANGED, listener);
      };
    },
  }),
  media: Object.freeze({
    openDialog: (kind: MediaDialogKind): Promise<SelectedMediaFile | null> =>
      ipcRenderer.invoke(CHANNELS.MEDIA_OPEN_DIALOG, kind),
    checkBundledAsset: (relativePath: string): Promise<boolean> =>
      ipcRenderer.invoke(CHANNELS.MEDIA_CHECK_BUNDLED_ASSET, relativePath),
  }),
  export: Object.freeze({
    saveImage: (payload: SaveImagePayload): Promise<string | null> =>
      ipcRenderer.invoke(CHANNELS.EXPORT_SAVE_IMAGE, payload),
    checkFfmpeg: (): Promise<FfmpegStatus> =>
      ipcRenderer.invoke(CHANNELS.EXPORT_CHECK_FFMPEG),
    selectVideoPath: (defaultFileName: string): Promise<string | null> =>
      ipcRenderer.invoke(CHANNELS.EXPORT_SELECT_VIDEO_PATH, defaultFileName),
    startVideo: (payload: StartVideoExportPayload): Promise<void> =>
      ipcRenderer.invoke(CHANNELS.EXPORT_START_VIDEO, payload),
    writeVideoFrame: (rgbaBytes: Uint8Array): Promise<void> =>
      ipcRenderer.invoke(CHANNELS.EXPORT_WRITE_VIDEO_FRAME, rgbaBytes),
    finishVideo: (): Promise<VideoExportResult> =>
      ipcRenderer.invoke(CHANNELS.EXPORT_FINISH_VIDEO),
    cancelVideo: (): Promise<void> =>
      ipcRenderer.invoke(CHANNELS.EXPORT_CANCEL_VIDEO),
  }),
  project: Object.freeze({
    save: (payload: {
      targetPath: string | null;
      manifest: OrbitProjectManifest;
      assets: ProjectAssetInputs;
    }): Promise<string | null> => ipcRenderer.invoke(CHANNELS.PROJECT_SAVE, payload),
    saveAs: (payload: {
      manifest: OrbitProjectManifest;
      assets: ProjectAssetInputs;
    }): Promise<string | null> => ipcRenderer.invoke(CHANNELS.PROJECT_SAVE_AS, payload),
    openDialog: (): Promise<LoadedProjectPayload | null> =>
      ipcRenderer.invoke(CHANNELS.PROJECT_OPEN_DIALOG),
    openPath: (filePath: string): Promise<LoadedProjectPayload> =>
      ipcRenderer.invoke(CHANNELS.PROJECT_OPEN_PATH, filePath),
    getRecent: (): Promise<RecentProjectEntry[]> =>
      ipcRenderer.invoke(CHANNELS.PROJECT_GET_RECENT),
    writeAutosave: (payload: AutosavePayload): Promise<void> =>
      ipcRenderer.invoke(CHANNELS.PROJECT_WRITE_AUTOSAVE, payload),
    readAutosave: () => ipcRenderer.invoke(CHANNELS.PROJECT_READ_AUTOSAVE),
    clearAutosave: (): Promise<void> =>
      ipcRenderer.invoke(CHANNELS.PROJECT_CLEAR_AUTOSAVE),
  }),
});

contextBridge.exposeInMainWorld('orbitAPI', orbitAPI);
