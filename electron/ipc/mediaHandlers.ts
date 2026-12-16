import fs from 'node:fs';
import path from 'node:path';
import { app, BrowserWindow, dialog, ipcMain, protocol } from 'electron';
import type { MediaDialogKind, SelectedMediaFile } from '../../src/types/ipc';
import { registerAllowedMediaFile, resolveMediaToken } from '../services/mediaRegistry';
import { assertTrustedSender, validateFilePath } from './validators';

const DIALOG_FILTERS: Record<
  MediaDialogKind,
  { title: string; name: string; extensions: string[]; dotExtensions: string[] }
> = {
  model: {
    title: 'Import 3D Device Model',
    name: '3D Models (GLB, GLTF)',
    extensions: ['glb', 'gltf'],
    dotExtensions: ['.glb', '.gltf'],
  },
  image: {
    title: 'Import Screen Screenshot',
    name: 'Images (PNG, JPG, WebP)',
    extensions: ['png', 'jpg', 'jpeg', 'webp'],
    dotExtensions: ['.png', '.jpg', '.jpeg', '.webp'],
  },
  video: {
    title: 'Import Screen Video',
    name: 'Videos (MP4, MOV)',
    extensions: ['mp4', 'mov'],
    dotExtensions: ['.mp4', '.mov'],
  },
  hdri: {
    title: 'Import Environment / Background',
    name: 'HDRI & Images (HDR, EXR, PNG, JPG, WebP)',
    extensions: ['hdr', 'exr', 'png', 'jpg', 'jpeg', 'webp'],
    dotExtensions: ['.hdr', '.exr', '.png', '.jpg', '.jpeg', '.webp'],
  },
};

export const MEDIA_IPC_CHANNELS = {
  OPEN_DIALOG: 'orbit:media:open-dialog',
  CHECK_BUNDLED_ASSET: 'orbit:media:check-bundled-asset',
} as const;

export function registerMediaProtocol(): void {
  protocol.handle('orbit-media', async (request) => {
    try {
      const url = new URL(request.url);
      if (url.hostname !== 'asset') {
        return new Response('Forbidden', { status: 403 });
      }
      const tokenPart = url.pathname.replace(/^\/+/, '');
      const registered = resolveMediaToken(tokenPart);
      if (!registered || !fs.existsSync(registered.filePath)) {
        return new Response('Not Found', { status: 404 });
      }

      const stat = fs.statSync(registered.filePath);
      const totalSize = stat.size;
      const rangeHeader = request.headers.get('range');

      if (rangeHeader) {
        const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
        if (!match) {
          return new Response('Invalid Range', { status: 416 });
        }
        const start = match[1] ? Number(match[1]) : 0;
        const end = match[2] ? Math.min(Number(match[2]), totalSize - 1) : totalSize - 1;
        if (start >= totalSize || start > end || Number.isNaN(start) || Number.isNaN(end)) {
          return new Response('Range Not Satisfiable', {
            status: 416,
            headers: { 'Content-Range': `bytes */${totalSize}` },
          });
        }
        const chunkSize = end - start + 1;
        const stream = fs.createReadStream(registered.filePath, { start, end });
        const webStream = new ReadableStream({
          start(controller) {
            stream.on('data', (chunk) => controller.enqueue(chunk));
            stream.on('end', () => controller.close());
            stream.on('error', (err) => controller.error(err));
          },
          cancel() {
            stream.destroy();
          },
        });
        return new Response(webStream, {
          status: 206,
          headers: {
            'Content-Type': registered.mimeType,
            'Content-Length': String(chunkSize),
            'Content-Range': `bytes ${start}-${end}/${totalSize}`,
            'Accept-Ranges': 'bytes',
          },
        });
      }

      const buffer = await fs.promises.readFile(registered.filePath);
      return new Response(buffer, {
        status: 200,
        headers: {
          'Content-Type': registered.mimeType,
          'Content-Length': String(totalSize),
          'Accept-Ranges': 'bytes',
        },
      });
    } catch {
      return new Response('Internal Media Error', { status: 500 });
    }
  });
}

export function registerMediaHandlers(
  getMainWindow: () => BrowserWindow | null,
  isDev: boolean,
): void {
  ipcMain.handle(
    MEDIA_IPC_CHANNELS.OPEN_DIALOG,
    async (event, kind: unknown): Promise<SelectedMediaFile | null> => {
      assertTrustedSender(event.senderFrame?.url ?? '', isDev);
      if (typeof kind !== 'string' || !(kind in DIALOG_FILTERS)) {
        throw new Error('Invalid media dialog kind.');
      }

      const cfg = DIALOG_FILTERS[kind as MediaDialogKind];
      const win = getMainWindow();
      const result = win
        ? await dialog.showOpenDialog(win, {
            title: cfg.title,
            properties: ['openFile'],
            filters: [{ name: cfg.name, extensions: cfg.extensions }],
          })
        : await dialog.showOpenDialog({
            title: cfg.title,
            properties: ['openFile'],
            filters: [{ name: cfg.name, extensions: cfg.extensions }],
          });

      if (result.canceled || result.filePaths.length === 0) {
        return null;
      }

      const validatedPath = validateFilePath(result.filePaths[0], cfg.dotExtensions);
      const registered = registerAllowedMediaFile(validatedPath);
      return {
        filePath: validatedPath,
        mediaUrl: registered.mediaUrl,
        fileName: registered.fileName,
        extension: registered.extension,
        sizeBytes: registered.sizeBytes,
      };
    },
  );

  ipcMain.handle(
    MEDIA_IPC_CHANNELS.CHECK_BUNDLED_ASSET,
    (event, relativePath: unknown): boolean => {
      assertTrustedSender(event.senderFrame?.url ?? '', isDev);
      if (typeof relativePath !== 'string' || relativePath.includes('..')) {
        return false;
      }
      const cleaned = relativePath.replace(/^\/+/, '');
      const baseDir = app.isPackaged
        ? path.join(process.resourcesPath, 'app.asar', 'dist')
        : path.join(app.getAppPath(), 'public');
      const fullPath = path.resolve(baseDir, cleaned);
      if (!fullPath.startsWith(path.resolve(baseDir))) {
        return false;
      }
      return fs.existsSync(fullPath);
    },
  );
}
