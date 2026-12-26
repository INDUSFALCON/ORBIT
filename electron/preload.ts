import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron';
import type {
  AppInfo,
  MediaDialogKind,
  OrbitAPI,
  SaveImagePayload,
  SelectedMediaFile,
  WindowStatePayload,
} from '../src/types/ipc';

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
  }),
});

contextBridge.exposeInMainWorld('orbitAPI', orbitAPI);
