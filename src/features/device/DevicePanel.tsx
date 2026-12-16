import React from 'react';
import { CheckCircle2, FolderOpen, RotateCcw, Smartphone } from 'lucide-react';
import { orbitClient } from '@/services/orbitApi';
import { useDeviceStore } from '@/stores/useDeviceStore';

export const DevicePanel: React.FC = () => {
  const sourceMode = useDeviceStore((s) => s.sourceMode);
  const modelName = useDeviceStore((s) => s.modelName);
  const meshNames = useDeviceStore((s) => s.meshNames);
  const selectedScreenMesh = useDeviceStore((s) => s.selectedScreenMesh);
  const isLoadingModel = useDeviceStore((s) => s.isLoadingModel);
  const modelError = useDeviceStore((s) => s.modelError);
  const setCustomModel = useDeviceStore((s) => s.setCustomModel);
  const resetToCalibration = useDeviceStore((s) => s.resetToCalibration);
  const setSelectedScreenMesh = useDeviceStore((s) => s.setSelectedScreenMesh);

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

      {/* Screen Mesh Mapping (shown when custom/bundled GLB is loaded) */}
      {meshNames.length > 0 && (
        <div className="rounded-md border border-orbit-border-subtle bg-orbit-surface/70 p-3">
          <label
            htmlFor="orbit-screen-mesh-select"
            className="block text-[11px] font-medium text-orbit-text"
          >
            Display Surface Mesh
          </label>
          <p className="mt-0.5 text-[10px] text-orbit-dim">
            Select which mesh receives screenshots and screen videos.
          </p>
          <select
            id="orbit-screen-mesh-select"
            value={selectedScreenMesh ?? ''}
            onChange={(e) => setSelectedScreenMesh(e.target.value || null)}
            className="mt-2 w-full rounded border border-orbit-border bg-orbit-panel px-2 py-1.5 text-xs text-orbit-text outline-none focus:border-orbit-accent"
          >
            <option value="">(Auto / None)</option>
            {meshNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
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
