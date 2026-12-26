import React from 'react';
import {
  Copy,
  Download,
  Eye,
  Minus,
  Orbit,
  Redo2,
  Save,
  Square,
  Undo2,
  X,
} from 'lucide-react';
import { orbitClient } from '@/services/orbitApi';
import { useAppStore } from '@/stores/useAppStore';
import { useHistoryStore } from '@/stores/useHistoryStore';
import { useProjectStore } from '@/stores/useProjectStore';
import { useViewportStore } from '@/stores/useViewportStore';

export const TopToolbar: React.FC = () => {
  const projectName = useAppStore((s) => s.projectName);
  const isMaximized = useAppStore((s) => s.isMaximized);
  const setIsMaximized = useAppStore((s) => s.setIsMaximized);
  const setExportModalOpen = useAppStore((s) => s.setExportModalOpen);
  const resetCamera = useViewportStore((s) => s.resetCamera);
  const toggleGrid = useViewportStore((s) => s.toggleGrid);
  const showGrid = useViewportStore((s) => s.showGrid);

  const canUndo = useHistoryStore((s) => s.past.length > 0);
  const canRedo = useHistoryStore((s) => s.future.length > 0);
  const undo = useHistoryStore((s) => s.undo);
  const redo = useHistoryStore((s) => s.redo);

  const isDirty = useProjectStore((s) => s.isDirty);
  const saveProject = useProjectStore((s) => s.saveProject);

  const handleToggleMaximize = async () => {
    const maximized = await orbitClient.toggleMaximizeWindow();
    setIsMaximized(maximized);
  };

  return (
    <header className="app-drag flex h-11 shrink-0 items-center justify-between border-b border-orbit-border bg-orbit-surface px-3 select-none">
      {/* Left: Brand + Project Name */}
      <div className="app-no-drag flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-orbit-accent-soft text-orbit-accent ring-1 ring-orbit-accent/30">
            <Orbit className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-semibold tracking-wider text-orbit-text">
            ORBIT
          </span>
        </div>

        <span className="h-3.5 w-px bg-orbit-border" />

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-orbit-muted">
            {projectName}
          </span>
          {isDirty && (
            <span
              title="Unsaved changes"
              className="h-1.5 w-1.5 rounded-full bg-orbit-accent"
            />
          )}
        </div>
      </div>

      {/* Center: History, Save & View Actions */}
      <div className="app-no-drag flex items-center gap-1">
        <button
          type="button"
          onClick={undo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          className="flex h-7 w-7 items-center justify-center rounded text-orbit-muted transition-colors hover:bg-orbit-elevated hover:text-orbit-text disabled:cursor-not-allowed disabled:text-orbit-dim/50 disabled:hover:bg-transparent"
        >
          <Undo2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={redo}
          disabled={!canRedo}
          title="Redo (Ctrl+Y)"
          className="flex h-7 w-7 items-center justify-center rounded text-orbit-muted transition-colors hover:bg-orbit-elevated hover:text-orbit-text disabled:cursor-not-allowed disabled:text-orbit-dim/50 disabled:hover:bg-transparent"
        >
          <Redo2 className="h-3.5 w-3.5" />
        </button>

        <span className="mx-1.5 h-3.5 w-px bg-orbit-border" />

        <button
          type="button"
          onClick={() => void saveProject()}
          title="Save Project (Ctrl+S)"
          className="flex h-7 items-center gap-1.5 rounded px-2 text-xs text-orbit-muted transition-colors hover:bg-orbit-elevated hover:text-orbit-text"
        >
          <Save className="h-3.5 w-3.5" />
          <span>Save</span>
        </button>

        <button
          type="button"
          onClick={resetCamera}
          title="Reset camera to Hero angle"
          className="flex h-7 items-center gap-1.5 rounded px-2 text-xs text-orbit-muted transition-colors hover:bg-orbit-elevated hover:text-orbit-text"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Reset View</span>
        </button>

        <button
          type="button"
          onClick={toggleGrid}
          title="Toggle floor grid"
          className={`flex h-7 items-center rounded px-2 text-xs transition-colors ${
            showGrid
              ? 'bg-orbit-accent-soft text-orbit-accent'
              : 'text-orbit-muted hover:bg-orbit-elevated hover:text-orbit-text'
          }`}
        >
          Grid
        </button>
      </div>

      {/* Right: Export CTA + Native Window Controls */}
      <div className="app-no-drag flex items-center gap-2">
        <button
          type="button"
          onClick={() => setExportModalOpen(true)}
          title="Export High-Resolution Image or MP4 Video"
          className="flex h-7 items-center gap-1.5 rounded-md bg-orbit-accent px-3 text-xs font-medium text-white transition-colors hover:bg-orbit-accent-hover"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export</span>
        </button>

        <span className="mx-1 h-4 w-px bg-orbit-border" />

        <div className="flex items-center">
          <button
            type="button"
            onClick={() => void orbitClient.minimizeWindow()}
            aria-label="Minimize window"
            className="flex h-8 w-9 items-center justify-center rounded text-orbit-muted transition-colors hover:bg-orbit-elevated hover:text-orbit-text"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => void handleToggleMaximize()}
            aria-label={isMaximized ? 'Restore window' : 'Maximize window'}
            className="flex h-8 w-9 items-center justify-center rounded text-orbit-muted transition-colors hover:bg-orbit-elevated hover:text-orbit-text"
          >
            {isMaximized ? (
              <Copy className="h-3 w-3" />
            ) : (
              <Square className="h-3 w-3" />
            )}
          </button>
          <button
            type="button"
            onClick={() => void orbitClient.closeWindow()}
            aria-label="Close window"
            className="flex h-8 w-9 items-center justify-center rounded text-orbit-muted transition-colors hover:bg-red-500/80 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
