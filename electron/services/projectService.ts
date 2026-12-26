import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';
import JSZip from 'jszip';
import type {
  AutosavePayload,
  LoadedProjectPayload,
  OrbitProjectManifest,
  ProjectAssetInputs,
  RecentProjectEntry,
} from '../../src/types/project';
import { registerAllowedMediaFile, resolveMediaToken } from './mediaRegistry';

const MAX_RECENT_PROJECTS = 8;

function getRecentProjectsPath(): string {
  return path.join(app.getPath('userData'), 'recent-projects.json');
}

function getAutosavePath(): string {
  return path.join(app.getPath('userData'), 'autosave', 'latest.json');
}

function resolveDiskPathFromInput(rawUrlOrPath: string | null | undefined): string | null {
  if (!rawUrlOrPath) return null;
  if (rawUrlOrPath.startsWith('orbit-media://asset/')) {
    const tokenPart = new URL(rawUrlOrPath).pathname.replace(/^\/+/, '');
    const entry = resolveMediaToken(tokenPart);
    return entry?.filePath ?? null;
  }
  if (fs.existsSync(rawUrlOrPath)) {
    return path.resolve(rawUrlOrPath);
  }
  return null;
}

export async function saveMockupProject(
  targetPath: string,
  manifest: OrbitProjectManifest,
  assets: ProjectAssetInputs,
): Promise<string> {
  const zip = new JSZip();
  const cloned: OrbitProjectManifest = structuredClone(manifest);

  const addAsset = async (
    diskPath: string | null,
    slotPrefix: string,
  ): Promise<string | null> => {
    if (!diskPath || !fs.existsSync(diskPath)) return null;
    const ext = path.extname(diskPath).toLowerCase();
    const archiveName = `assets/${slotPrefix}${ext}`;
    const bytes = await fs.promises.readFile(diskPath);
    zip.file(archiveName, bytes);
    return archiveName;
  };

  const screenAsset = await addAsset(
    resolveDiskPathFromInput(assets.screenMediaFilePath),
    'screen-media',
  );
  if (screenAsset) {
    cloned.media.assetName = screenAsset;
    cloned.media.inlineDataUrl = null;
  }

  const bgAsset = await addAsset(
    resolveDiskPathFromInput(assets.bgImageUrl),
    'background-image',
  );
  if (bgAsset) cloned.background.imageAssetName = bgAsset;

  const hdriAsset = await addAsset(
    resolveDiskPathFromInput(assets.hdriUrl),
    'environment-hdri',
  );
  if (hdriAsset) cloned.background.hdriAssetName = hdriAsset;

  const modelAsset = await addAsset(
    resolveDiskPathFromInput(assets.customModelUrl),
    'custom-device',
  );
  if (modelAsset) cloned.device.modelAssetName = modelAsset;

  cloned.savedAt = new Date().toISOString();
  zip.file('manifest.json', JSON.stringify(cloned, null, 2));

  const outBuffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });

  await fs.promises.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.promises.writeFile(targetPath, outBuffer);
  await addRecentProject({
    id: cloned.id,
    name: cloned.name,
    filePath: targetPath,
    savedAt: cloned.savedAt,
  });

  return targetPath;
}

export async function openMockupProject(
  mockupPath: string,
): Promise<LoadedProjectPayload> {
  const bytes = await fs.promises.readFile(mockupPath);
  const zip = await JSZip.loadAsync(bytes);
  const manifestEntry = zip.file('manifest.json');
  if (!manifestEntry) {
    throw new Error('Invalid .mockup file: manifest.json is missing.');
  }

  const rawManifest = await manifestEntry.async('string');
  const manifest = JSON.parse(rawManifest) as OrbitProjectManifest;
  if (
    typeof manifest !== 'object' ||
    manifest === null ||
    typeof manifest.schemaVersion !== 'number'
  ) {
    throw new Error('Invalid .mockup manifest format.');
  }

  const projectIdSafe = (manifest.id || 'project').replace(/[^a-zA-Z0-9_-]/g, '_');
  const extractDir = path.join(
    app.getPath('userData'),
    'project-cache',
    projectIdSafe,
  );
  await fs.promises.mkdir(extractDir, { recursive: true });

  const extractAsset = async (
    archiveName: string | null | undefined,
  ): Promise<{ filePath: string; mediaUrl: string } | null> => {
    if (!archiveName) return null;
    const file = zip.file(archiveName);
    if (!file) return null;
    const safeFileName = path.basename(archiveName).replace(/[^a-zA-Z0-9._-]/g, '_');
    const outPath = path.join(extractDir, safeFileName);
    const content = await file.async('nodebuffer');
    await fs.promises.writeFile(outPath, content);
    const registered = registerAllowedMediaFile(outPath);
    return { filePath: outPath, mediaUrl: registered.mediaUrl };
  };

  const screenExtracted = await extractAsset(manifest.media?.assetName);
  const bgExtracted = await extractAsset(manifest.background?.imageAssetName);
  const hdriExtracted = await extractAsset(manifest.background?.hdriAssetName);
  const modelExtracted = await extractAsset(manifest.device?.modelAssetName);

  await addRecentProject({
    id: manifest.id,
    name: manifest.name,
    filePath: mockupPath,
    savedAt: manifest.savedAt || new Date().toISOString(),
  });

  return {
    filePath: mockupPath,
    manifest,
    resolvedMediaUrl:
      screenExtracted?.mediaUrl ?? manifest.media?.inlineDataUrl ?? null,
    resolvedMediaFilePath: screenExtracted?.filePath ?? null,
    resolvedBgImageUrl: bgExtracted?.mediaUrl ?? null,
    resolvedHdriUrl: hdriExtracted?.mediaUrl ?? null,
    resolvedModelUrl: modelExtracted?.mediaUrl ?? null,
  };
}

export async function getRecentProjects(): Promise<RecentProjectEntry[]> {
  try {
    const raw = await fs.promises.readFile(getRecentProjectsPath(), 'utf8');
    const list = JSON.parse(raw) as RecentProjectEntry[];
    if (!Array.isArray(list)) return [];
    return list.filter((item) => typeof item.filePath === 'string' && fs.existsSync(item.filePath));
  } catch {
    return [];
  }
}

async function addRecentProject(entry: RecentProjectEntry): Promise<void> {
  const current = await getRecentProjects();
  const filtered = current.filter(
    (item) => path.resolve(item.filePath) !== path.resolve(entry.filePath),
  );
  const next = [entry, ...filtered].slice(0, MAX_RECENT_PROJECTS);
  const filePath = getRecentProjectsPath();
  await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
  await fs.promises.writeFile(filePath, JSON.stringify(next, null, 2));
}

export async function writeAutosave(payload: AutosavePayload): Promise<void> {
  const target = getAutosavePath();
  await fs.promises.mkdir(path.dirname(target), { recursive: true });
  await fs.promises.writeFile(target, JSON.stringify(payload, null, 2));
}

export async function readAutosave(): Promise<{
  payload: AutosavePayload;
  resolvedMediaUrl: string | null;
} | null> {
  try {
    const raw = await fs.promises.readFile(getAutosavePath(), 'utf8');
    const payload = JSON.parse(raw) as AutosavePayload;
    let resolvedMediaUrl: string | null = payload.manifest.media.inlineDataUrl ?? null;
    if (payload.mediaFilePath && fs.existsSync(payload.mediaFilePath)) {
      resolvedMediaUrl = registerAllowedMediaFile(payload.mediaFilePath).mediaUrl;
    }
    return { payload, resolvedMediaUrl };
  } catch {
    return null;
  }
}

export async function clearAutosave(): Promise<void> {
  await fs.promises.unlink(getAutosavePath()).catch(() => undefined);
}
