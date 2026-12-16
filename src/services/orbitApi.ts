import type { AppInfo, OrbitAPI } from '@/types/ipc';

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
};
