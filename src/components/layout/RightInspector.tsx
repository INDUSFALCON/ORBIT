import React from 'react';
import { Move3d, Palette, RotateCcw, Sparkles, Sun } from 'lucide-react';
import { SliderControl } from '@/components/controls/SliderControl';
import { LightingPanel } from '@/features/lighting/LightingPanel';
import { MaterialsPanel } from '@/features/materials/MaterialsPanel';
import { useAppStore, type InspectorTab } from '@/stores/useAppStore';
import { useLightingStore } from '@/stores/useLightingStore';
import { useMaterialsStore } from '@/stores/useMaterialsStore';
import { useViewportStore } from '@/stores/useViewportStore';

interface InspectorSection {
  id: InspectorTab;
  label: string;
  milestone: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const INSPECTOR_TABS: InspectorSection[] = [
  {
    id: 'transform',
    label: 'Pose',
    milestone: 'M2',
    description: 'Device position, rotation, and scale.',
    icon: Move3d,
  },
  {
    id: 'lighting',
    label: 'Light',
    milestone: 'M6',
    description: 'Studio/City/Night environment presets, key/fill/rim lights, and exposure.',
    icon: Sun,
  },
  {
    id: 'materials',
    label: 'Mat',
    milestone: 'M6',
    description: 'Titanium frame finish, roughness, glass reflection, and screen brightness.',
    icon: Sparkles,
  },
  {
    id: 'background',
    label: 'BG',
    milestone: 'M7',
    description: 'Solid, gradient, aurora, mesh, spotlight, horizon, and HDRI backdrops.',
    icon: Palette,
  },
];

export const RightInspector: React.FC = () => {
  const activeTab = useAppStore((s) => s.activeInspectorTab);
  const setActiveTab = useAppStore((s) => s.setActiveInspectorTab);
  const deviceTransform = useViewportStore((s) => s.deviceTransform);
  const setDevicePosition = useViewportStore((s) => s.setDevicePosition);
  const setDeviceRotationDeg = useViewportStore((s) => s.setDeviceRotationDeg);
  const setDeviceScale = useViewportStore((s) => s.setDeviceScale);
  const resetDeviceTransform = useViewportStore((s) => s.resetDeviceTransform);
  const resetLighting = useLightingStore((s) => s.resetLighting);
  const resetMaterials = useMaterialsStore((s) => s.resetMaterials);

  const current =
    INSPECTOR_TABS.find((t) => t.id === activeTab) ?? INSPECTOR_TABS[0];

  const handleResetTab = () => {
    if (activeTab === 'transform') resetDeviceTransform();
    else if (activeTab === 'lighting') resetLighting();
    else if (activeTab === 'materials') resetMaterials();
  };

  return (
    <aside className="flex w-72 shrink-0 flex-col border-l border-orbit-border bg-orbit-surface">
      {/* Segmented Tabs */}
      <div className="grid grid-cols-4 gap-1 border-b border-orbit-border p-2">
        {INSPECTOR_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 rounded py-1.5 text-[10px] font-medium transition-colors ${
                isActive
                  ? 'bg-orbit-accent-soft text-orbit-accent ring-1 ring-orbit-accent/30'
                  : 'text-orbit-muted hover:bg-orbit-elevated hover:text-orbit-text'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Inspector Content */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-orbit-text">
            {current.label} Inspector
          </h3>
          {activeTab !== 'background' ? (
            <button
              type="button"
              onClick={handleResetTab}
              className="flex items-center gap-1 rounded bg-orbit-elevated px-1.5 py-0.5 text-[10px] font-medium text-orbit-muted transition-colors hover:text-orbit-text"
              title={`Reset ${current.label}`}
            >
              <RotateCcw className="h-2.5 w-2.5" />
              Reset
            </button>
          ) : (
            <span className="rounded bg-orbit-elevated px-1.5 py-0.5 text-[10px] font-medium text-orbit-muted">
              Planned · {current.milestone}
            </span>
          )}
        </div>

        {activeTab === 'transform' ? (
          <div className="mt-3 flex flex-col gap-4">
            <div className="flex flex-col gap-2.5 rounded-md border border-orbit-border-subtle bg-orbit-panel p-3">
              <span className="text-[11px] font-medium text-orbit-text">
                Position
              </span>
              <SliderControl
                label="X"
                value={deviceTransform.position[0]}
                min={-2}
                max={2}
                step={0.01}
                defaultValue={0}
                onChange={(v) => setDevicePosition(0, v)}
              />
              <SliderControl
                label="Y"
                value={deviceTransform.position[1]}
                min={-1}
                max={2}
                step={0.01}
                defaultValue={0}
                onChange={(v) => setDevicePosition(1, v)}
              />
              <SliderControl
                label="Z"
                value={deviceTransform.position[2]}
                min={-2}
                max={2}
                step={0.01}
                defaultValue={0}
                onChange={(v) => setDevicePosition(2, v)}
              />
            </div>

            <div className="flex flex-col gap-2.5 rounded-md border border-orbit-border-subtle bg-orbit-panel p-3">
              <span className="text-[11px] font-medium text-orbit-text">
                Rotation
              </span>
              <SliderControl
                label="Pitch (X)"
                value={deviceTransform.rotationDeg[0]}
                min={-180}
                max={180}
                step={1}
                unit="°"
                defaultValue={0}
                onChange={(v) => setDeviceRotationDeg(0, v)}
              />
              <SliderControl
                label="Yaw (Y)"
                value={deviceTransform.rotationDeg[1]}
                min={-180}
                max={180}
                step={1}
                unit="°"
                defaultValue={0}
                onChange={(v) => setDeviceRotationDeg(1, v)}
              />
              <SliderControl
                label="Roll (Z)"
                value={deviceTransform.rotationDeg[2]}
                min={-180}
                max={180}
                step={1}
                unit="°"
                defaultValue={0}
                onChange={(v) => setDeviceRotationDeg(2, v)}
              />
            </div>

            <div className="flex flex-col gap-2.5 rounded-md border border-orbit-border-subtle bg-orbit-panel p-3">
              <span className="text-[11px] font-medium text-orbit-text">
                Scale
              </span>
              <SliderControl
                label="Uniform Scale"
                value={deviceTransform.scale}
                min={0.5}
                max={1.8}
                step={0.01}
                unit="×"
                defaultValue={1}
                onChange={setDeviceScale}
              />
            </div>
          </div>
        ) : activeTab === 'lighting' ? (
          <div className="mt-3">
            <LightingPanel />
          </div>
        ) : activeTab === 'materials' ? (
          <div className="mt-3">
            <MaterialsPanel />
          </div>
        ) : (
          <div className="mt-3 rounded-md border border-orbit-border-subtle bg-orbit-panel p-3">
            <p className="text-xs leading-relaxed text-orbit-muted">
              {current.description}
            </p>
            <p className="mt-2 text-[11px] text-orbit-dim">
              No simulated controls are shown before {current.milestone} is wired to the 3D scene.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
};
