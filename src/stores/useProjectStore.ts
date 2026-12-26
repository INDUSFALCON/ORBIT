import { create } from 'zustand';
import { orbitClient } from '@/services/orbitApi';
import {
  applyProjectManifest,
  buildProjectManifest,
  resetAllStudioStoresForNewProject,
} from '@/services/projectSerializer';
import { useMediaStore } from '@/stores/useMediaStore';
import type { AutosavePayload, RecentProjectEntry } from '@/types/project';

function makeProjectId(): string {
  return `orbit_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

interface ProjectState {
  projectId: string;
  currentFilePath: string | null;
  isDirty: boolean;
  isBusy: boolean;
  lastSavedAt: string | null;
  recentProjects: RecentProjectEntry[];
  pendingAutosave: {
    payload: AutosavePayload;
    resolvedMediaUrl: string | null;
  } | null;
  statusMessage: string | null;
  errorMessage: string | null;

  markDirty: () => void;
  refreshRecentProjects: () => Promise<void>;
  checkAutosaveRecovery: () => Promise<void>;
  restoreAutosave: () => Promise<void>;
  dismissAutosave: () => Promise<void>;
  performAutosave: () => Promise<void>;
  newProject: () => Promise<void>;
  saveProject: () => Promise<void>;
  saveProjectAs: () => Promise<void>;
  openProject: () => Promise<void>;
  openRecentProject: (filePath: string) => Promise<void>;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projectId: makeProjectId(),
  currentFilePath: null,
  isDirty: false,
  isBusy: false,
  lastSavedAt: null,
  recentProjects: [],
  pendingAutosave: null,
  statusMessage: null,
  errorMessage: null,

  markDirty: () => {
    if (!get().isDirty) set({ isDirty: true });
  },

  refreshRecentProjects: async () => {
    const recent = await orbitClient.getRecentProjects();
    set({ recentProjects: recent });
  },

  checkAutosaveRecovery: async () => {
    const found = await orbitClient.readAutosave();
    if (found) {
      set({ pendingAutosave: found });
    }
  },

  restoreAutosave: async () => {
    const pending = get().pendingAutosave;
    if (!pending) return;
    applyProjectManifest(pending.payload.manifest, {
      resolvedMediaUrl: pending.resolvedMediaUrl,
      resolvedMediaFilePath: pending.payload.mediaFilePath,
    });
    set({
      projectId: pending.payload.manifest.id,
      currentFilePath: pending.payload.filePath,
      isDirty: true,
      pendingAutosave: null,
      statusMessage: 'Restored unsaved autosave session.',
      errorMessage: null,
    });
  },

  dismissAutosave: async () => {
    await orbitClient.clearAutosave();
    set({ pendingAutosave: null });
  },

  performAutosave: async () => {
    if (!get().isDirty || !orbitClient.isElectron()) return;
    const { manifest } = buildProjectManifest(get().projectId);
    const mediaFilePath = useMediaStore.getState().filePath;
    await orbitClient.writeAutosave({
      savedAt: new Date().toISOString(),
      filePath: get().currentFilePath,
      manifest,
      mediaFilePath,
    });
  },

  newProject: async () => {
    resetAllStudioStoresForNewProject();
    await orbitClient.clearAutosave();
    set({
      projectId: makeProjectId(),
      currentFilePath: null,
      isDirty: false,
      lastSavedAt: null,
      pendingAutosave: null,
      statusMessage: 'Started a new studio project.',
      errorMessage: null,
    });
  },

  saveProject: async () => {
    set({ isBusy: true, errorMessage: null, statusMessage: null });
    try {
      const { manifest, assets } = buildProjectManifest(get().projectId);
      const savedPath = await orbitClient.saveProject({
        targetPath: get().currentFilePath,
        manifest,
        assets,
      });
      if (savedPath) {
        await get().refreshRecentProjects();
        set({
          currentFilePath: savedPath,
          isDirty: false,
          lastSavedAt: new Date().toISOString(),
          pendingAutosave: null,
          statusMessage: `Saved project to ${savedPath}`,
        });
      }
    } catch (err) {
      set({
        errorMessage:
          err instanceof Error ? err.message : 'Failed to save project.',
      });
    } finally {
      set({ isBusy: false });
    }
  },

  saveProjectAs: async () => {
    set({ isBusy: true, errorMessage: null, statusMessage: null });
    try {
      const { manifest, assets } = buildProjectManifest(get().projectId);
      const savedPath = await orbitClient.saveProjectAs({ manifest, assets });
      if (savedPath) {
        await get().refreshRecentProjects();
        set({
          currentFilePath: savedPath,
          isDirty: false,
          lastSavedAt: new Date().toISOString(),
          pendingAutosave: null,
          statusMessage: `Saved copy to ${savedPath}`,
        });
      }
    } catch (err) {
      set({
        errorMessage:
          err instanceof Error ? err.message : 'Failed to save project copy.',
      });
    } finally {
      set({ isBusy: false });
    }
  },

  openProject: async () => {
    set({ isBusy: true, errorMessage: null, statusMessage: null });
    try {
      const loaded = await orbitClient.openProjectDialog();
      if (!loaded) return;
      applyProjectManifest(loaded.manifest, loaded);
      await orbitClient.clearAutosave();
      await get().refreshRecentProjects();
      set({
        projectId: loaded.manifest.id,
        currentFilePath: loaded.filePath,
        isDirty: false,
        lastSavedAt: loaded.manifest.savedAt,
        pendingAutosave: null,
        statusMessage: `Opened ${loaded.manifest.name}`,
      });
    } catch (err) {
      set({
        errorMessage:
          err instanceof Error ? err.message : 'Failed to open .mockup file.',
      });
    } finally {
      set({ isBusy: false });
    }
  },

  openRecentProject: async (filePath) => {
    set({ isBusy: true, errorMessage: null, statusMessage: null });
    try {
      const loaded = await orbitClient.openProjectPath(filePath);
      if (!loaded) return;
      applyProjectManifest(loaded.manifest, loaded);
      await orbitClient.clearAutosave();
      await get().refreshRecentProjects();
      set({
        projectId: loaded.manifest.id,
        currentFilePath: loaded.filePath,
        isDirty: false,
        lastSavedAt: loaded.manifest.savedAt,
        pendingAutosave: null,
        statusMessage: `Opened ${loaded.manifest.name}`,
      });
    } catch (err) {
      set({
        errorMessage:
          err instanceof Error ? err.message : 'Failed to open recent project.',
      });
    } finally {
      set({ isBusy: false });
    }
  },
}));
