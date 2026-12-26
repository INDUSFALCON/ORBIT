import fs from 'node:fs';
import { BrowserWindow, dialog, ipcMain } from 'electron';
import { assertTrustedSender, validateFilePath } from './validators';

const MAX_IMAGE_BYTES = 80 * 1024 * 1024;

export const EXPORT_IPC_CHANNELS = {
  SAVE_IMAGE: 'orbit:export:save-image',
} as const;

export function registerExportHandlers(
  getMainWindow: () => BrowserWindow | null,
  isDev: boolean,
): void {
  ipcMain.handle(
    EXPORT_IPC_CHANNELS.SAVE_IMAGE,
    async (event, rawPayload: unknown): Promise<string | null> => {
      assertTrustedSender(event.senderFrame?.url ?? '', isDev);

      if (typeof rawPayload !== 'object' || rawPayload === null) {
        throw new Error('Invalid image export payload.');
      }

      const payload = rawPayload as {
        defaultFileName?: unknown;
        format?: unknown;
        bytes?: unknown;
      };

      const format = payload.format === 'jpg' ? 'jpg' : 'png';
      const defaultName =
        typeof payload.defaultFileName === 'string' &&
        payload.defaultFileName.trim().length > 0
          ? payload.defaultFileName.replace(/[<>:"/\\|?*]/g, '_')
          : `orbit-render.${format}`;

      if (!(payload.bytes instanceof Uint8Array)) {
        throw new Error('Image export payload must contain binary Uint8Array bytes.');
      }
      if (payload.bytes.byteLength === 0 || payload.bytes.byteLength > MAX_IMAGE_BYTES) {
        throw new Error('Image export size exceeds allowed bounds.');
      }

      const win = getMainWindow();
      const filter =
        format === 'jpg'
          ? { name: 'JPEG Image', extensions: ['jpg', 'jpeg'] }
          : { name: 'PNG Image', extensions: ['png'] };

      const saveOpts = {
        title: 'Save Rendered Image',
        defaultPath: defaultName,
        filters: [filter],
      };

      const result = win
        ? await dialog.showSaveDialog(win, saveOpts)
        : await dialog.showSaveDialog(saveOpts);

      if (result.canceled || !result.filePath) {
        return null;
      }

      const allowedExts = format === 'jpg' ? ['.jpg', '.jpeg'] : ['.png'];
      const validatedPath = validateFilePath(result.filePath, allowedExts);
      await fs.promises.writeFile(validatedPath, payload.bytes);
      return validatedPath;
    },
  );
}
