import React from 'react';
import {
  CheckCircle2,
  Crosshair,
  FolderOpen,
  RotateCcw,
  Smartphone,
} from 'lucide-react';
import { orbitClient } from '@/services/orbitApi';
import { useDeviceStore, type ScreenUvMode } from '@/stores/useDeviceStore';

const UV_MODES: { id: ScreenUvMode; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'planar', label: 'Planar' },
  { id: 'original', label: 'Raw UV' },
];

export const DevicePanel: React.FC = () => {
  const sourceMode = useDeviceStore((s) => s.sourceMode);
  const modelName = useDeviceStore((s) => s.modelName);
  const meshEntries = useDeviceStore((s) => s.meshEntries);
  const selectedScreenMesh = useDeviceStore((s) => s.selectedScreenMesh);
  const isPickingScreenMesh = useDeviceStore((s) => s.isPickingScreenMesh);
  const screenUvMode = useDeviceStore((s) => s.screenUvMode);
  const screenFlipX = useDeviceStore((s) => s.screenFlipX);
  const screenFlipY = useDeviceStore((s) => s.screenFlipY);
  const screenRotate90 = useDeviceStore((s) => s.screenRotate90);
  const isLoadingModel = useDeviceStore((s) => s.isLoadingModel);
  const modelError = useDeviceStore((s) => s.modelError);

  const setCustomModel = useDeviceStore((s) => s.setCustomModel);
  const resetToCalibration = useDeviceStore((s) => s.resetToCalibration);
  const setSelectedScreenMesh = useDeviceStore((s) => s.setSelectedScreenMesh);
  const setPickingScreenMesh = useDeviceStore((s) => s.setPickingScreenMesh);
  const setScreenUvMode = useDeviceStore((s) => s.setScreenUvMode);
  const setScreenFlipX = useDeviceStore((s) => s.setScreenFlipX);
  const setScreenFlipY = useDeviceStore((s) => s.setScreenFlipY);
  const setScreenRotate90 = useDeviceStore((s) => s.setScreenRotate90);

  const handleImportGlb = async () => {
    const selected = await orbitClient.openMediaDialog('model');
    if (!selected) return;
    setCustomModel(selected.mediaUrl, selected.fileName);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Active Model Card */}
      <div className="rounded-md border border-orbit-border-subtle bg-orbit-surface/70 p-3">
        <div className="flex items-start gap-2">
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded bg-orbit-accent-soft text-orbit-accent">
            <Smartphone className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-orbit-text">
              {modelName}
            </p>
            <p className="mt-0.5 text-[11px] text-orbit-muted">
              {sourceMode === 'calibration'
                ? 'Built-in UV-calibrated chassis'
                : 'Normalized external GLB/GLTF'}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => void handleImportGlb()}
            disabled={isLoadingModel}
            className="flex w-full items-center justify-center gap-1.5 rounded-md bg-orbit-accent px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-orbit-accent-hover disabled:opacity-50"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span>{isLoadingModel ? 'Loading GLB...' : 'Load .glb / .gltf'}</span>
          </button>

          {sourceMode !== 'calibration' && (
            <button
              type="button"
              onClick={resetToCalibration}
              className="flex w-full items-center justify-center gap-1.5 rounded-md border border-orbit-border bg-orbit-panel px-2.5 py-1.5 text-xs text-orbit-muted transition-colors hover:text-orbit-text"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Use Calibration Chassis</span>
            </button>
          )}
        </div>

        {modelError && (
          <p className="mt-2 rounded bg-red-500/10 p-2 text-[11px] text-red-300">
            {modelError}
          </p>
        )}
      </div>

      {/* Screen Mesh Mapping & UV Controls (shown when custom/bundled GLB is loaded) */}
      {meshEntries.length > 0 && (
        <div className="flex flex-col gap-2.5 rounded-md border border-orbit-border-subtle bg-orbit-surface/70 p-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="orbit-screen-mesh-select"
              className="text-[11px] font-medium text-orbit-text"
            >
              Display Surface Mesh
            </label>
            <button
              type="button"
              onClick={() => setPickingScreenMesh(!isPickingScreenMesh)}
              className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                isPickingScreenMesh
                  ? 'bg-orbit-accent text-white'
                  : 'bg-orbit-elevated text-orbit-muted hover:text-orbit-text'
              }`}
              title="Click the phone screen directly in the 3D viewport"
            >
              <Crosshair className="h-2.5 w-2.5" />
              <span>{isPickingScreenMesh ? 'Click Screen...' : 'Pick in 3D'}</span>
            </button>
          </div>

          <select
            id="orbit-screen-mesh-select"
            value={selectedScreenMesh ?? ''}
            onChange={(e) => setSelectedScreenMesh(e.target.value || null)}
            className="w-full rounded border border-orbit-border bg-orbit-panel px-2 py-1.5 text-xs text-orbit-text outline-none focus:border-orbit-accent"
          >
            <option value="">(None Selected)</option>
            {meshEntries.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.label} · [{entry.materialName}]
              </option>
            ))}
          </select>

          {!selectedScreenMesh && (
            <p className="rounded bg-amber-500/10 p-2 text-[10px] text-amber-200">
              No screen mesh auto-detected. Click <strong>Pick in 3D</strong> and click the phone screen, or choose it above.
            </p>
          )}

          {/* UV Projection & Orientation */}
          <div className="border-t border-orbit-border-subtle pt-2">
            <span className="text-[10px] font-medium text-orbit-muted">
              Screen UV Mapping
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-1 rounded bg-orbit-panel p-1">
              {UV_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setScreenUvMode(m.id)}
                  className={`rounded py-1 text-[10px] font-medium transition-colors ${
                    screenUvMode === m.id
                      ? 'bg-orbit-accent-soft text-orbit-accent'
                      : 'text-orbit-muted hover:text-orbit-text'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="mt-2 grid grid-cols-3 gap-1">
              <button
                type="button"
                onClick={() => setScreenFlipX(!screenFlipX)}
                className={`rounded border py-1 text-[10px] font-medium transition-colors ${
                  screenFlipX
                    ? 'border-orbit-accent/50 bg-orbit-accent-soft text-orbit-accent'
                    : 'border-orbit-border bg-orbit-panel text-orbit-muted hover:text-orbit-text'
                }`}
              >
                Flip X
              </button>
              <button
                type="button"
                onClick={() => setScreenFlipY(!screenFlipY)}
                className={`rounded border py-1 text-[10px] font-medium transition-colors ${
                  screenFlipY
                    ? 'border-orbit-accent/50 bg-orbit-accent-soft text-orbit-accent'
                    : 'border-orbit-border bg-orbit-panel text-orbit-muted hover:text-orbit-text'
                }`}
              >
                Flip Y
              </button>
              <button
                type="button"
                onClick={() => setScreenRotate90(!screenRotate90)}
                className={`rounded border py-1 text-[10px] font-medium transition-colors ${
                  screenRotate90
                    ? 'border-orbit-accent/50 bg-orbit-accent-soft text-orbit-accent'
                    : 'border-orbit-border bg-orbit-panel text-orbit-muted hover:text-orbit-text'
                }`}
              >
                Rotate 90°
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Verified Model Guidance */}
      <div className="rounded-md border border-orbit-border-subtle bg-orbit-surface/50 p-3">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-orbit-text">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
          <span>iPhone 17 Pro Asset Prep</span>
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-orbit-muted">
          CC BY 4.0 Sketchfab candidates (Ranguel &amp; PikkmeStudios) are verified in{' '}
          <code className="text-orbit-text">docs/ASSET_LICENSES.md</code>. Export via{' '}
          <code className="text-orbit-text">scripts/blender_prepare_device.py</code> to{' '}
          <code className="text-orbit-text">public/models/iphone-17-pro.glb</code> or load above.
        </p>
      </div>
    </div>
  );
};
