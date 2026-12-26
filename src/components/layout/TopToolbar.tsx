import React from 'react';
import {
  Download,
  Eye,
  Minus,
  Orbit,
  Redo2,
  Square,
  Copy,
  Undo2,
  X,
} from 'lucide-react';
import { orbitClient } from '@/services/orbitApi';
import { useAppStore } from '@/stores/useAppStore';
import { useViewportStore } from '@/stores/useViewportStore';

export const TopToolbar: React.FC = () => {
  const projectName = useAppStore((s) => s.projectName);
  const isMaximized = useAppStore((s) => s.isMaximized);
  const setIsMaximized = useAppStore((s) => s.setIsMaximized);
  const setExportModalOpen = useAppStore((s) => s.setExportModalOpen);
  const resetCamera = useViewportStore((s) => s.resetCamera);
  const toggleGrid = useViewportStore((s) => s.toggleGrid);
  const showGrid = useViewportStore((s) => s.showGrid);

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
          <span className="rounded bg-orbit-elevated px-1.5 py-0.5 text-[10px] font-medium text-orbit-dim">
            M10 Video Export
          </span>
        </div>
      </div>

      {/* Center: History & View Actions */}
      <div className="app-no-drag flex items-center gap-1">
        <button
          type="button"
          disabled
          title="Undo — Planned (Scene history)"
          className="flex h-7 w-7 cursor-not-allowed items-center justify-center rounded text-orbit-dim/60"
        >
          <Undo2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          disabled
          title="Redo — Planned (Scene history)"
          className="flex h-7 w-7 cursor-not-allowed items-center justify-center rounded text-orbit-dim/60"
        >
          <Redo2 className="h-3.5 w-3.5" />
        </button>

        <span className="mx-1.5 h-3.5 w-px bg-orbit-border" />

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
          title="Export High-Resolution Image"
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
