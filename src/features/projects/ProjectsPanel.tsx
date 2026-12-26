import React, { useEffect } from 'react';
import {
  FilePlus2,
  FolderOpen,
  History,
  RotateCcw,
  Save,
  SaveAll,
  Trash2,
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { useProjectStore } from '@/stores/useProjectStore';

export const ProjectsPanel: React.FC = () => {
  const projectName = useAppStore((s) => s.projectName);
  const setProjectName = useAppStore((s) => s.setProjectName);

  const currentFilePath = useProjectStore((s) => s.currentFilePath);
  const isDirty = useProjectStore((s) => s.isDirty);
  const isBusy = useProjectStore((s) => s.isBusy);
  const recentProjects = useProjectStore((s) => s.recentProjects);
  const pendingAutosave = useProjectStore((s) => s.pendingAutosave);
  const statusMessage = useProjectStore((s) => s.statusMessage);
  const errorMessage = useProjectStore((s) => s.errorMessage);

  const markDirty = useProjectStore((s) => s.markDirty);
  const refreshRecentProjects = useProjectStore((s) => s.refreshRecentProjects);
  const newProject = useProjectStore((s) => s.newProject);
  const saveProject = useProjectStore((s) => s.saveProject);
  const saveProjectAs = useProjectStore((s) => s.saveProjectAs);
  const openProject = useProjectStore((s) => s.openProject);
  const openRecentProject = useProjectStore((s) => s.openRecentProject);
  const restoreAutosave = useProjectStore((s) => s.restoreAutosave);
  const dismissAutosave = useProjectStore((s) => s.dismissAutosave);

  useEffect(() => {
    void refreshRecentProjects();
  }, [refreshRecentProjects]);

  return (
    <div className="flex flex-col gap-3">
      {/* Autosave Recovery Prompt */}
      {pendingAutosave && (
        <div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3">
          <div className="text-[11px] font-semibold text-amber-200">
            Autosave Recovery Available
          </div>
          <p className="mt-1 text-[10px] text-amber-200/80">
            Found unsaved session from{' '}
            {new Date(pendingAutosave.payload.savedAt).toLocaleTimeString()}.
          </p>
          <div className="mt-2 flex gap-1.5">
            <button
              type="button"
              onClick={() => void restoreAutosave()}
              className="flex flex-1 items-center justify-center gap-1 rounded bg-amber-500 px-2 py-1 text-[11px] font-semibold text-black hover:bg-amber-400"
            >
              <RotateCcw className="h-3 w-3" />
              Restore
            </button>
            <button
              type="button"
              onClick={() => void dismissAutosave()}
              className="flex items-center justify-center rounded border border-amber-500/40 px-2 py-1 text-[11px] text-amber-200 hover:bg-amber-500/20"
              title="Discard recovery"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}

      {/* Active Project Metadata & Actions */}
      <div className="rounded-md border border-orbit-border-subtle bg-orbit-surface/70 p-3">
        <label
          htmlFor="orbit-project-name"
          className="block text-[11px] font-medium text-orbit-text"
        >
          Project Name
        </label>
        <input
          id="orbit-project-name"
          type="text"
          value={projectName}
          onChange={(e) => {
            setProjectName(e.target.value);
            markDirty();
          }}
          className="mt-1.5 w-full rounded border border-orbit-border bg-orbit-panel px-2 py-1.5 text-xs text-orbit-text outline-none focus:border-orbit-accent"
        />
        <p className="mt-1.5 truncate text-[10px] text-orbit-dim">
          {currentFilePath
            ? `${isDirty ? '● Unsaved changes · ' : ''}${currentFilePath}`
            : 'Unsaved local draft (.mockup)'}
        </p>

        <div className="mt-3 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void saveProject()}
            className="flex items-center justify-center gap-1.5 rounded bg-orbit-accent px-2 py-1.5 text-xs font-medium text-white hover:bg-orbit-accent-hover disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save</span>
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void saveProjectAs()}
            className="flex items-center justify-center gap-1.5 rounded border border-orbit-border bg-orbit-panel px-2 py-1.5 text-xs text-orbit-text hover:bg-orbit-elevated disabled:opacity-50"
          >
            <SaveAll className="h-3.5 w-3.5" />
            <span>Save As</span>
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void openProject()}
            className="flex items-center justify-center gap-1.5 rounded border border-orbit-border bg-orbit-panel px-2 py-1.5 text-xs text-orbit-text hover:bg-orbit-elevated disabled:opacity-50"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span>Open</span>
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => void newProject()}
            className="flex items-center justify-center gap-1.5 rounded border border-orbit-border bg-orbit-panel px-2 py-1.5 text-xs text-orbit-muted hover:bg-orbit-elevated hover:text-orbit-text disabled:opacity-50"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            <span>New</span>
          </button>
        </div>

        {statusMessage && (
          <p className="mt-2 break-all rounded bg-emerald-500/10 p-2 text-[10px] text-emerald-300">
            {statusMessage}
          </p>
        )}
        {errorMessage && (
          <p className="mt-2 rounded bg-red-500/10 p-2 text-[10px] text-red-300">
            {errorMessage}
          </p>
        )}
      </div>

      {/* Recent Projects */}
      <div className="rounded-md border border-orbit-border-subtle bg-orbit-surface/70 p-3">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-orbit-text">
          <History className="h-3.5 w-3.5 text-orbit-accent" />
          <span>Recent Projects</span>
        </div>

        {recentProjects.length === 0 ? (
          <p className="mt-2 text-[11px] text-orbit-dim">
            No saved .mockup projects yet.
          </p>
        ) : (
          <div className="mt-2 flex flex-col gap-1.5">
            {recentProjects.map((entry) => (
              <button
                key={entry.filePath}
                type="button"
                disabled={isBusy}
                onClick={() => void openRecentProject(entry.filePath)}
                className="rounded border border-orbit-border-subtle bg-orbit-panel p-2 text-left transition-colors hover:border-orbit-accent/40 hover:bg-orbit-elevated"
              >
                <div className="truncate text-xs font-medium text-orbit-text">
                  {entry.name}
                </div>
                <div className="mt-0.5 truncate text-[10px] text-orbit-dim">
                  {entry.filePath}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
