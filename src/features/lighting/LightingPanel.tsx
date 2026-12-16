import React from 'react';
import { SliderControl } from '@/components/controls/SliderControl';
import { useLightingStore } from '@/stores/useLightingStore';
import { LIGHTING_PRESETS, type LightingPresetId } from '@/types/lighting';

const PRESET_IDS: LightingPresetId[] = [
  'studio',
  'interior',
  'city',
  'courtyard',
  'forest',
  'sunrise',
  'sunset',
  'night',
];

export const LightingPanel: React.FC = () => {
  const lighting = useLightingStore();

  return (
    <div className="flex flex-col gap-3">
      {/* 8 Environment Presets */}
      <div className="rounded-md border border-orbit-border-subtle bg-orbit-panel p-2.5">
        <span className="text-[11px] font-medium text-orbit-text">
          Environment Preset
        </span>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {PRESET_IDS.map((id) => {
            const cfg = LIGHTING_PRESETS[id];
            const isActive = lighting.preset === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => lighting.applyPreset(id)}
                className={`rounded px-2 py-1.5 text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'bg-orbit-accent-soft text-orbit-accent ring-1 ring-orbit-accent/40'
                    : 'bg-orbit-surface text-orbit-muted hover:bg-orbit-elevated hover:text-orbit-text'
                }`}
              >
                {cfg.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Environment & Exposure */}
      <div className="flex flex-col gap-2.5 rounded-md border border-orbit-border-subtle bg-orbit-panel p-3">
        <span className="text-[11px] font-medium text-orbit-text">
          Environment &amp; Exposure
        </span>
        <SliderControl
          label="Env Intensity"
          value={lighting.environmentIntensity}
          min={0}
          max={2.5}
          step={0.02}
          defaultValue={0.9}
          onChange={(v) => lighting.updateLighting({ environmentIntensity: v })}
        />
        <SliderControl
          label="Env Rotation"
          value={lighting.environmentRotationDeg}
          min={0}
          max={360}
          step={1}
          unit="°"
          defaultValue={130}
          onChange={(v) => lighting.updateLighting({ environmentRotationDeg: v })}
        />
        <SliderControl
          label="Exposure"
          value={lighting.exposure}
          min={0.4}
          max={2.0}
          step={0.02}
          defaultValue={1.0}
          onChange={(v) => lighting.updateLighting({ exposure: v })}
        />
      </div>

      {/* Key / Fill / Rim Rig */}
      <div className="flex flex-col gap-2.5 rounded-md border border-orbit-border-subtle bg-orbit-panel p-3">
        <span className="text-[11px] font-medium text-orbit-text">
          Studio Lights
        </span>
        <SliderControl
          label="Key Light"
          value={lighting.keyIntensity}
          min={0}
          max={5}
          step={0.05}
          defaultValue={2.1}
          onChange={(v) => lighting.updateLighting({ keyIntensity: v })}
        />
        <SliderControl
          label="Key Angle"
          value={lighting.keyAzimuthDeg}
          min={-180}
          max={180}
          step={1}
          unit="°"
          defaultValue={38}
          onChange={(v) => lighting.updateLighting({ keyAzimuthDeg: v })}
        />
        <SliderControl
          label="Key Elevation"
          value={lighting.keyElevationDeg}
          min={-30}
          max={85}
          step={1}
          unit="°"
          defaultValue={45}
          onChange={(v) => lighting.updateLighting({ keyElevationDeg: v })}
        />
        <SliderControl
          label="Fill Light"
          value={lighting.fillIntensity}
          min={0}
          max={3}
          step={0.05}
          defaultValue={0.75}
          onChange={(v) => lighting.updateLighting({ fillIntensity: v })}
        />
        <SliderControl
          label="Rim Light"
          value={lighting.rimIntensity}
          min={0}
          max={4}
          step={0.05}
          defaultValue={1.4}
          onChange={(v) => lighting.updateLighting({ rimIntensity: v })}
        />

        <div className="mt-1 flex items-center justify-between border-t border-orbit-border-subtle pt-2">
          <span className="text-[11px] text-orbit-muted">Key Color</span>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="color"
              value={lighting.keyColor}
              onChange={(e) =>
                lighting.updateLighting({ keyColor: e.target.value })
              }
              className="h-5 w-7 cursor-pointer rounded border border-orbit-border bg-transparent p-0"
            />
            <span className="font-mono text-[10px] text-orbit-text">
              {lighting.keyColor.toUpperCase()}
            </span>
          </label>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[11px] text-orbit-muted">Rim Color</span>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="color"
              value={lighting.rimColor}
              onChange={(e) =>
                lighting.updateLighting({ rimColor: e.target.value })
              }
              className="h-5 w-7 cursor-pointer rounded border border-orbit-border bg-transparent p-0"
            />
            <span className="font-mono text-[10px] text-orbit-text">
              {lighting.rimColor.toUpperCase()}
            </span>
          </label>
        </div>
      </div>

      {/* Floor Shadows */}
      <div className="flex flex-col gap-2.5 rounded-md border border-orbit-border-subtle bg-orbit-panel p-3">
        <span className="text-[11px] font-medium text-orbit-text">
          Floor Shadow
        </span>
        <SliderControl
          label="Shadow Intensity"
          value={lighting.shadowIntensity}
          min={0}
          max={1}
          step={0.02}
          defaultValue={0.48}
          onChange={(v) => lighting.updateLighting({ shadowIntensity: v })}
        />
        <SliderControl
          label="Shadow Softness"
          value={lighting.shadowSoftness}
          min={0.5}
          max={5}
          step={0.1}
          defaultValue={2.4}
          onChange={(v) => lighting.updateLighting({ shadowSoftness: v })}
        />
      </div>
    </div>
  );
};
