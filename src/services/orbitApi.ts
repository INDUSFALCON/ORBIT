import type {
  AppInfo,
  FfmpegStatus,
  MediaDialogKind,
  OrbitAPI,
  SaveImagePayload,
  SelectedMediaFile,
  StartVideoExportPayload,
  VideoExportResult,
} from '@/types/ipc';
import type {
  AutosavePayload,
  LoadedProjectPayload,
  OrbitProjectManifest,
  ProjectAssetInputs,
  RecentProjectEntry,
} from '@/types/project';

function getBridge(): OrbitAPI | null {
  return typeof window !== 'undefined' && window.orbitAPI ? window.orbitAPI : null;
}

export const orbitClient = {
  isElectron(): boolean {
    return getBridge() !== null;
  },

  async getAppInfo(): Promise<AppInfo> {
    const api = getBridge();
    if (!api) {
      return {
        name: 'ORBIT — 3D Mockup Studio',
        version: '0.1.0-web',
        electronVersion: 'browser',
        platform: navigator.platform,
        isPackaged: false,
      };
    }
    return api.app.getInfo();
  },

  async minimizeWindow(): Promise<void> {
    await getBridge()?.window.minimize();
  },

  async toggleMaximizeWindow(): Promise<boolean> {
    const res = await getBridge()?.window.toggleMaximize();
    return res?.isMaximized ?? false;
  },

  async closeWindow(): Promise<void> {
    await getBridge()?.window.close();
  },

  async isWindowMaximized(): Promise<boolean> {
    return (await getBridge()?.window.isMaximized()) ?? false;
  },

  onWindowMaximizedChange(callback: (isMaximized: boolean) => void): () => void {
    const api = getBridge();
    if (!api) return () => {};
    return api.window.onMaximizedChange(callback);
  },

  async openMediaDialog(kind: MediaDialogKind): Promise<SelectedMediaFile | null> {
    const api = getBridge();
    if (!api) return null;
    return api.media.openDialog(kind);
  },

  async checkBundledAsset(relativePath: string): Promise<boolean> {
    const api = getBridge();
    if (!api) return false;
    return api.media.checkBundledAsset(relativePath);
  },

  async saveImage(payload: SaveImagePayload): Promise<string | null> {
    const api = getBridge();
    if (!api) return null;
    return api.export.saveImage(payload);
  },

  async checkFfmpeg(): Promise<FfmpegStatus> {
    const api = getBridge();
    if (!api) return { available: false, source: 'none', version: null };
    return api.export.checkFfmpeg();
  },

  async selectVideoPath(defaultFileName: string): Promise<string | null> {
    const api = getBridge();
    if (!api) return null;
    return api.export.selectVideoPath(defaultFileName);
  },

  async startVideoExport(payload: StartVideoExportPayload): Promise<void> {
    const api = getBridge();
    if (!api) throw new Error('Video export requires the Electron desktop shell.');
    return api.export.startVideo(payload);
  },

  async writeVideoFrame(rgbaBytes: Uint8Array): Promise<void> {
    const api = getBridge();
    if (!api) throw new Error('Video export requires the Electron desktop shell.');
    return api.export.writeVideoFrame(rgbaBytes);
  },

  async finishVideoExport(): Promise<VideoExportResult> {
    const api = getBridge();
    if (!api) throw new Error('Video export requires the Electron desktop shell.');
    return api.export.finishVideo();
  },

  async cancelVideoExport(): Promise<void> {
    await getBridge()?.export.cancelVideo();
  },

  async saveProject(payload: {
    targetPath: string | null;
    manifest: OrbitProjectManifest;
    assets: ProjectAssetInputs;
  }): Promise<string | null> {
    const api = getBridge();
    if (!api) return null;
    return api.project.save(payload);
  },

  async saveProjectAs(payload: {
    manifest: OrbitProjectManifest;
    assets: ProjectAssetInputs;
  }): Promise<string | null> {
    const api = getBridge();
    if (!api) return null;
    return api.project.saveAs(payload);
  },

  async openProjectDialog(): Promise<LoadedProjectPayload | null> {
    const api = getBridge();
    if (!api) return null;
    return api.project.openDialog();
  },

  async openProjectPath(filePath: string): Promise<LoadedProjectPayload | null> {
    const api = getBridge();
    if (!api) return null;
    return api.project.openPath(filePath);
  },

  async getRecentProjects(): Promise<RecentProjectEntry[]> {
    const api = getBridge();
    if (!api) return [];
    return api.project.getRecent();
  },

  async writeAutosave(payload: AutosavePayload): Promise<void> {
    await getBridge()?.project.writeAutosave(payload);
  },

  async readAutosave(): Promise<{
    payload: AutosavePayload;
    resolvedMediaUrl: string | null;
  } | null> {
    const api = getBridge();
    if (!api) return null;
    return api.project.readAutosave();
  },

  async clearAutosave(): Promise<void> {
    await getBridge()?.project.clearAutosave();
  },
};
