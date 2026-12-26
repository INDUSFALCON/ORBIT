import React from 'react';
import { Grid3x3, RotateCcw } from 'lucide-react';
import { ErrorBoundary } from '@/app/ErrorBoundary';
import { OrbitScene } from '@/three/OrbitScene';
import { CAMERA_PRESETS, type CameraPresetId } from '@/types/scene';
import { useDeviceStore } from '@/stores/useDeviceStore';
import { useViewportStore } from '@/stores/useViewportStore';

const PRESET_ORDER: CameraPresetId[] = [
  'hero',
  'front',
  'back',
  'left',
  'right',
  'angled',
];

export const ViewportCanvas: React.FC = () => {
  const activePreset = useViewportStore((s) => s.activePreset);
  const showGrid = useViewportStore((s) => s.showGrid);
  const applyCameraPreset = useViewportStore((s) => s.applyCameraPreset);
  const resetCamera = useViewportStore((s) => s.resetCamera);
  const toggleGrid = useViewportStore((s) => s.toggleGrid);
  const modelName = useDeviceStore((s) => s.modelName);
  const isPickingScreenMesh = useDeviceStore((s) => s.isPickingScreenMesh);
  const setPickingScreenMesh = useDeviceStore((s) => s.setPickingScreenMesh);

  return (
    <main className="relative flex flex-1 overflow-hidden bg-orbit-bg">
      <ErrorBoundary>
        <OrbitScene />
      </ErrorBoundary>

      {/* Top-Left HUD */}
      <div className="pointer-events-none absolute left-4 top-3 flex flex-col gap-0.5 select-none">
        <span className="text-xs font-semibold text-orbit-text">
          ORBIT 3D Renderer
        </span>
        <span className="text-[11px] text-orbit-muted">
          Drag to orbit · Scroll to zoom · Right-drag to pan
        </span>
      </div>

      {/* Top-Right Active Device Badge */}
      <div className="pointer-events-none absolute right-4 top-3 rounded-md border border-orbit-border bg-orbit-surface/85 px-2.5 py-1 text-[10px] font-medium text-orbit-muted backdrop-blur select-none">
        {modelName}
      </div>

      {/* Screen Mesh Pick Mode Prompt */}
      {isPickingScreenMesh && (
        <div className="absolute left-1/2 top-3 flex -translate-x-1/2 items-center gap-2 rounded-md border border-orbit-accent/60 bg-orbit-surface/95 px-3 py-1.5 text-xs text-orbit-text shadow-xl backdrop-blur">
          <span>Click directly on the 3D phone screen surface to assign it</span>
          <button
            type="button"
            onClick={() => setPickingScreenMesh(false)}
            className="rounded bg-orbit-elevated px-2 py-0.5 text-[10px] text-orbit-muted hover:text-orbit-text"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Bottom-Center Floating Camera Preset Bar */}
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-lg border border-orbit-border bg-orbit-surface/90 p-1 shadow-xl backdrop-blur">
        {PRESET_ORDER.map((id) => {
          const preset = CAMERA_PRESETS[id];
          const isActive = activePreset === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => applyCameraPreset(id)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                isActive
                  ? 'bg-orbit-accent-soft text-orbit-accent ring-1 ring-orbit-accent/30'
                  : 'text-orbit-muted hover:bg-orbit-elevated hover:text-orbit-text'
              }`}
            >
              {preset.label}
            </button>
          );
        })}

        <span className="mx-0.5 h-4 w-px bg-orbit-border" />

        <button
          type="button"
          onClick={resetCamera}
          title="Reset Camera (Hero)"
          className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-orbit-muted transition-colors hover:bg-orbit-elevated hover:text-orbit-text"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </button>

        <button
          type="button"
          onClick={toggleGrid}
          title="Toggle Studio Floor Grid"
          className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] transition-colors ${
            showGrid
              ? 'bg-orbit-elevated text-orbit-text'
              : 'text-orbit-dim hover:bg-orbit-elevated hover:text-orbit-text'
          }`}
        >
          <Grid3x3 className="h-3 w-3" />
          <span>Grid</span>
        </button>
      </div>
    </main>
  );
};
