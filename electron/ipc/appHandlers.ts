import { app, BrowserWindow, ipcMain } from 'electron';
import type { AppInfo, WindowStatePayload } from '../../src/types/ipc';
import { assertTrustedSender } from './validators';

export const IPC_CHANNELS = {
  APP_GET_INFO: 'orbit:app:get-info',
  WINDOW_MINIMIZE: 'orbit:window:minimize',
  WINDOW_TOGGLE_MAXIMIZE: 'orbit:window:toggle-maximize',
  WINDOW_CLOSE: 'orbit:window:close',
  WINDOW_IS_MAXIMIZED: 'orbit:window:is-maximized',
  WINDOW_MAXIMIZED_CHANGED: 'orbit:window:maximized-changed',
} as const;

export function registerAppHandlers(getMainWindow: () => BrowserWindow | null, isDev: boolean): void {
  ipcMain.handle(IPC_CHANNELS.APP_GET_INFO, (event): AppInfo => {
    assertTrustedSender(event.senderFrame?.url ?? '', isDev);
    return {
      name: 'ORBIT — 3D Mockup Studio',
      version: app.getVersion(),
      electronVersion: process.versions.electron,
      platform: process.platform,
      isPackaged: app.isPackaged,
    };
  });

  ipcMain.handle(IPC_CHANNELS.WINDOW_MINIMIZE, (event): void => {
    assertTrustedSender(event.senderFrame?.url ?? '', isDev);
    getMainWindow()?.minimize();
  });

  ipcMain.handle(IPC_CHANNELS.WINDOW_TOGGLE_MAXIMIZE, (event): WindowStatePayload => {
    assertTrustedSender(event.senderFrame?.url ?? '', isDev);
    const win = getMainWindow();
    if (!win) return { isMaximized: false };
    if (win.isMaximized()) {
      win.unmaximize();
    } else {
      win.maximize();
    }
    return { isMaximized: win.isMaximized() };
  });

  ipcMain.handle(IPC_CHANNELS.WINDOW_CLOSE, (event): void => {
    assertTrustedSender(event.senderFrame?.url ?? '', isDev);
    getMainWindow()?.close();
  });

  ipcMain.handle(IPC_CHANNELS.WINDOW_IS_MAXIMIZED, (event): boolean => {
    assertTrustedSender(event.senderFrame?.url ?? '', isDev);
    return getMainWindow()?.isMaximized() ?? false;
  });
}
