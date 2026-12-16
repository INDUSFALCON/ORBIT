import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

interface RegisteredAsset {
  filePath: string;
  mimeType: string;
}

const MIME_BY_EXT: Record<string, string> = {
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.hdr': 'application/octet-stream',
  '.exr': 'application/octet-stream',
};

const tokenMap = new Map<string, RegisteredAsset>();
const pathToToken = new Map<string, string>();

export function registerAllowedMediaFile(resolvedPath: string): {
  token: string;
  mediaUrl: string;
  fileName: string;
  extension: string;
  sizeBytes: number;
} {
  const normalized = path.resolve(resolvedPath);
  const ext = path.extname(normalized).toLowerCase();
  const mimeType = MIME_BY_EXT[ext] ?? 'application/octet-stream';
  const stat = fs.statSync(normalized);

  if (!stat.isFile()) {
    throw new Error('Selected path is not a regular file.');
  }

  let token = pathToToken.get(normalized);
  if (!token) {
    token = crypto.randomBytes(16).toString('hex');
    pathToToken.set(normalized, token);
    tokenMap.set(token, { filePath: normalized, mimeType });
  }

  return {
    token,
    mediaUrl: `orbit-media://asset/${token}${ext}`,
    fileName: path.basename(normalized),
    extension: ext,
    sizeBytes: stat.size,
  };
}

export function resolveMediaToken(tokenWithOptionalExt: string): RegisteredAsset | null {
  const token = tokenWithOptionalExt.replace(/\.[a-z0-9]+$/i, '');
  return tokenMap.get(token) ?? null;
}

export function clearMediaRegistry(): void {
  tokenMap.clear();
  pathToToken.clear();
}
