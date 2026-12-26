import fs from 'node:fs';
import { BrowserWindow, dialog, ipcMain } from 'electron';
import type {
  FfmpegStatus,
  StartVideoExportPayload,
  VideoExportResult,
} from '../../src/types/ipc';
import { ffmpegService } from '../services/ffmpegService';
import { assertTrustedSender, validateFilePath } from './validators';

const MAX_IMAGE_BYTES = 80 * 1024 * 1024;
const ALLOWED_FPS = new Set([24, 30, 60]);

export const EXPORT_IPC_CHANNELS = {
  SAVE_IMAGE: 'orbit:export:save-image',
  CHECK_FFMPEG: 'orbit:export:check-ffmpeg',
  SELECT_VIDEO_PATH: 'orbit:export:select-video-path',
  START_VIDEO: 'orbit:export:start-video',
  WRITE_VIDEO_FRAME: 'orbit:export:write-video-frame',
  FINISH_VIDEO: 'orbit:export:finish-video',
  CANCEL_VIDEO: 'orbit:export:cancel-video',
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

  ipcMain.handle(
    EXPORT_IPC_CHANNELS.CHECK_FFMPEG,
    (event): FfmpegStatus => {
      assertTrustedSender(event.senderFrame?.url ?? '', isDev);
      return ffmpegService.checkAvailability();
    },
  );

  ipcMain.handle(
    EXPORT_IPC_CHANNELS.SELECT_VIDEO_PATH,
    async (event, rawDefaultName: unknown): Promise<string | null> => {
      assertTrustedSender(event.senderFrame?.url ?? '', isDev);
      const defaultName =
        typeof rawDefaultName === 'string' && rawDefaultName.trim().length > 0
          ? rawDefaultName.replace(/[<>:"/\\|?*]/g, '_')
          : 'orbit-animation.mp4';

      const win = getMainWindow();
      const opts = {
        title: 'Export MP4 Video',
        defaultPath: defaultName,
        filters: [{ name: 'MP4 Video (H.264)', extensions: ['mp4'] }],
      };

      const result = win
        ? await dialog.showSaveDialog(win, opts)
        : await dialog.showSaveDialog(opts);

      if (result.canceled || !result.filePath) {
        return null;
      }

      return validateFilePath(result.filePath, ['.mp4']);
    },
  );

  ipcMain.handle(
    EXPORT_IPC_CHANNELS.START_VIDEO,
    (event, rawPayload: unknown): void => {
      assertTrustedSender(event.senderFrame?.url ?? '', isDev);
      if (typeof rawPayload !== 'object' || rawPayload === null) {
        throw new Error('Invalid video export start payload.');
      }

      const payload = rawPayload as Partial<StartVideoExportPayload>;
      const outputPath = validateFilePath(payload.outputPath, ['.mp4']);
      const width = Number(payload.width);
      const height = Number(payload.height);
      const fps = Number(payload.fps);
      const totalFrames = Number(payload.totalFrames);

      if (
        !Number.isInteger(width) ||
        !Number.isInteger(height) ||
        width < 128 ||
        width > 4320 ||
        height < 128 ||
        height > 4320 ||
        width % 2 !== 0 ||
        height % 2 !== 0
      ) {
        throw new Error('Video dimensions must be even integers between 128 and 4320.');
      }
      if (!ALLOWED_FPS.has(fps)) {
        throw new Error('Unsupported FPS value.');
      }
      if (!Number.isInteger(totalFrames) || totalFrames < 1 || totalFrames > 7200) {
        throw new Error('Total frame count out of allowed range (1..7200).');
      }

      ffmpegService.startSession({
        outputPath,
        width,
        height,
        fps,
        totalFrames,
      });
    },
  );

  ipcMain.handle(
    EXPORT_IPC_CHANNELS.WRITE_VIDEO_FRAME,
    async (event, rawBytes: unknown): Promise<void> => {
      assertTrustedSender(event.senderFrame?.url ?? '', isDev);
      if (!(rawBytes instanceof Uint8Array)) {
        throw new Error('Frame payload must be a Uint8Array.');
      }
      await ffmpegService.writeFrame(rawBytes);
    },
  );

  ipcMain.handle(
    EXPORT_IPC_CHANNELS.FINISH_VIDEO,
    async (event): Promise<VideoExportResult> => {
      assertTrustedSender(event.senderFrame?.url ?? '', isDev);
      return ffmpegService.finishSession();
    },
  );

  ipcMain.handle(
    EXPORT_IPC_CHANNELS.CANCEL_VIDEO,
    async (event): Promise<void> => {
      assertTrustedSender(event.senderFrame?.url ?? '', isDev);
      await ffmpegService.cancelSession();
    },
  );
}
