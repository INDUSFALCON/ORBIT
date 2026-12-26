import { BrowserWindow, dialog, ipcMain } from 'electron';
import type {
  AutosavePayload,
  LoadedProjectPayload,
  OrbitProjectManifest,
  ProjectAssetInputs,
  RecentProjectEntry,
} from '../../src/types/project';
import {
  clearAutosave,
  getRecentProjects,
  openMockupProject,
  readAutosave,
  saveMockupProject,
  writeAutosave,
} from '../services/projectService';
import { assertTrustedSender, validateFilePath } from './validators';

export const PROJECT_IPC_CHANNELS = {
  SAVE: 'orbit:project:save',
  SAVE_AS: 'orbit:project:save-as',
  OPEN_DIALOG: 'orbit:project:open-dialog',
  OPEN_PATH: 'orbit:project:open-path',
  GET_RECENT: 'orbit:project:get-recent',
  WRITE_AUTOSAVE: 'orbit:project:write-autosave',
  READ_AUTOSAVE: 'orbit:project:read-autosave',
  CLEAR_AUTOSAVE: 'orbit:project:clear-autosave',
} as const;

function sanitizeFileName(name: string): string {
  const cleaned = name.trim().replace(/[<>:"/\\|?*]/g, '-');
  return cleaned || 'untitled-mockup';
}

export function registerProjectHandlers(
  getMainWindow: () => BrowserWindow | null,
  isDev: boolean,
): void {
  ipcMain.handle(
    PROJECT_IPC_CHANNELS.SAVE,
    async (event, rawPayload: unknown): Promise<string | null> => {
      assertTrustedSender(event.senderFrame?.url ?? '', isDev);
      if (typeof rawPayload !== 'object' || rawPayload === null) {
        throw new Error('Invalid project save payload.');
      }

      const payload = rawPayload as {
        targetPath?: unknown;
        manifest?: OrbitProjectManifest;
        assets?: ProjectAssetInputs;
      };
      if (!payload.manifest) {
        throw new Error('Missing project manifest.');
      }

      let targetPath: string | null = null;
      if (typeof payload.targetPath === 'string' && payload.targetPath.trim()) {
        targetPath = validateFilePath(payload.targetPath, ['.mockup']);
      } else {
        const win = getMainWindow();
        const opts = {
          title: 'Save ORBIT Project',
          defaultPath: `${sanitizeFileName(payload.manifest.name)}.mockup`,
          filters: [{ name: 'ORBIT Mockup Project', extensions: ['mockup'] }],
        };
        const res = win
          ? await dialog.showSaveDialog(win, opts)
          : await dialog.showSaveDialog(opts);
        if (res.canceled || !res.filePath) return null;
        targetPath = validateFilePath(res.filePath, ['.mockup']);
      }

      const saved = await saveMockupProject(
        targetPath,
        payload.manifest,
        payload.assets ?? {},
      );
      await clearAutosave();
      return saved;
    },
  );

  ipcMain.handle(
    PROJECT_IPC_CHANNELS.SAVE_AS,
    async (event, rawPayload: unknown): Promise<string | null> => {
      assertTrustedSender(event.senderFrame?.url ?? '', isDev);
      if (typeof rawPayload !== 'object' || rawPayload === null) {
        throw new Error('Invalid project save-as payload.');
      }
      const payload = rawPayload as {
        manifest?: OrbitProjectManifest;
        assets?: ProjectAssetInputs;
      };
      if (!payload.manifest) {
        throw new Error('Missing project manifest.');
      }

      const win = getMainWindow();
      const opts = {
        title: 'Save ORBIT Project As',
        defaultPath: `${sanitizeFileName(payload.manifest.name)}.mockup`,
        filters: [{ name: 'ORBIT Mockup Project', extensions: ['mockup'] }],
      };
      const res = win
        ? await dialog.showSaveDialog(win, opts)
        : await dialog.showSaveDialog(opts);
      if (res.canceled || !res.filePath) return null;

      const targetPath = validateFilePath(res.filePath, ['.mockup']);
      const saved = await saveMockupProject(
        targetPath,
        payload.manifest,
        payload.assets ?? {},
      );
      await clearAutosave();
      return saved;
    },
  );

  ipcMain.handle(
    PROJECT_IPC_CHANNELS.OPEN_DIALOG,
    async (event): Promise<LoadedProjectPayload | null> => {
      assertTrustedSender(event.senderFrame?.url ?? '', isDev);
      const win = getMainWindow();
      const opts = {
        title: 'Open ORBIT Project',
        properties: ['openFile'] as Array<'openFile'>,
        filters: [{ name: 'ORBIT Mockup Project', extensions: ['mockup'] }],
      };
      const res = win
        ? await dialog.showOpenDialog(win, opts)
        : await dialog.showOpenDialog(opts);
      if (res.canceled || res.filePaths.length === 0) return null;

      const validPath = validateFilePath(res.filePaths[0], ['.mockup']);
      return openMockupProject(validPath);
    },
  );

  ipcMain.handle(
    PROJECT_IPC_CHANNELS.OPEN_PATH,
    async (event, rawPath: unknown): Promise<LoadedProjectPayload> => {
      assertTrustedSender(event.senderFrame?.url ?? '', isDev);
      const validPath = validateFilePath(rawPath, ['.mockup']);
      return openMockupProject(validPath);
    },
  );

  ipcMain.handle(
    PROJECT_IPC_CHANNELS.GET_RECENT,
    async (event): Promise<RecentProjectEntry[]> => {
      assertTrustedSender(event.senderFrame?.url ?? '', isDev);
      return getRecentProjects();
    },
  );

  ipcMain.handle(
    PROJECT_IPC_CHANNELS.WRITE_AUTOSAVE,
    async (event, rawPayload: unknown): Promise<void> => {
      assertTrustedSender(event.senderFrame?.url ?? '', isDev);
      if (typeof rawPayload !== 'object' || rawPayload === null) {
        throw new Error('Invalid autosave payload.');
      }
      await writeAutosave(rawPayload as AutosavePayload);
    },
  );

  ipcMain.handle(
    PROJECT_IPC_CHANNELS.READ_AUTOSAVE,
    async (event) => {
      assertTrustedSender(event.senderFrame?.url ?? '', isDev);
      return readAutosave();
    },
  );

  ipcMain.handle(
    PROJECT_IPC_CHANNELS.CLEAR_AUTOSAVE,
    async (event): Promise<void> => {
      assertTrustedSender(event.senderFrame?.url ?? '', isDev);
      await clearAutosave();
    },
  );
}
