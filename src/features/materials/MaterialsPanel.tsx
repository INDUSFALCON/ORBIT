import React from 'react';
import { SliderControl } from '@/components/controls/SliderControl';
import { useMaterialsStore } from '@/stores/useMaterialsStore';
import { MATERIAL_PRESETS, type MaterialPresetId } from '@/types/materials';

const MATERIAL_IDS: MaterialPresetId[] = [
  'black-titanium',
  'natural-titanium',
  'white-titanium',
  'desert-titanium',
  'matte-stealth',
  'chrome-studio',
];

export const MaterialsPanel: React.FC = () => {
  const materials = useMaterialsStore();

  return (
    <div className="flex flex-col gap-3">
      {/* Finish Presets */}
      <div className="rounded-md border border-orbit-border-subtle bg-orbit-panel p-2.5">
        <span className="text-[11px] font-medium text-orbit-text">
          Hardware Finish
        </span>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {MATERIAL_IDS.map((id) => {
            const cfg = MATERIAL_PRESETS[id];
            const isActive = materials.preset === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => materials.applyPreset(id)}
                className={`flex items-center gap-1.5 rounded px-2 py-1.5 text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'bg-orbit-accent-soft text-orbit-accent ring-1 ring-orbit-accent/40'
                    : 'bg-orbit-surface text-orbit-muted hover:bg-orbit-elevated hover:text-orbit-text'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/20"
                  style={{ backgroundColor: cfg.frameColor }}
                />
                <span className="truncate">{cfg.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Frame Properties */}
      <div className="flex flex-col gap-2.5 rounded-md border border-orbit-border-subtle bg-orbit-panel p-3">
        <span className="text-[11px] font-medium text-orbit-text">
          Chassis Frame
        </span>

        <div className="flex items-center justify-between">
          <span className="text-[11px] text-orbit-muted">Frame Color</span>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="color"
              value={materials.frameColor}
              onChange={(e) =>
                materials.updateMaterials({ frameColor: e.target.value })
              }
              className="h-5 w-7 cursor-pointer rounded border border-orbit-border bg-transparent p-0"
            />
            <span className="font-mono text-[10px] text-orbit-text">
              {materials.frameColor.toUpperCase()}
            </span>
          </label>
        </div>

        <SliderControl
          label="Roughness"
          value={materials.frameRoughness}
          min={0.04}
          max={0.95}
          step={0.01}
          defaultValue={0.26}
          onChange={(v) => materials.updateMaterials({ frameRoughness: v })}
        />
        <SliderControl
          label="Metalness"
          value={materials.frameMetalness}
          min={0}
          max={1}
          step={0.01}
          defaultValue={0.88}
          onChange={(v) => materials.updateMaterials({ frameMetalness: v })}
        />
      </div>

      {/* Glass, Display & Optics */}
      <div className="flex flex-col gap-2.5 rounded-md border border-orbit-border-subtle bg-orbit-panel p-3">
        <span className="text-[11px] font-medium text-orbit-text">
          Glass, Screen &amp; Optics
        </span>
        <SliderControl
          label="Glass Reflection"
          value={materials.glassReflectivity}
          min={0}
          max={0.35}
          step={0.01}
          defaultValue={0.08}
          onChange={(v) => materials.updateMaterials({ glassReflectivity: v })}
        />
        <SliderControl
          label="Screen Brightness"
          value={materials.screenBrightness}
          min={0.3}
          max={1.8}
          step={0.02}
          defaultValue={1.0}
          onChange={(v) => materials.updateMaterials({ screenBrightness: v })}
        />
        <SliderControl
          label="Lens Roughness"
          value={materials.lensRoughness}
          min={0.01}
          max={0.4}
          step={0.01}
          defaultValue={0.04}
          onChange={(v) => materials.updateMaterials({ lensRoughness: v })}
        />

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-orbit-muted">Lens Tint</span>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="color"
              value={materials.lensColor}
              onChange={(e) =>
                materials.updateMaterials({ lensColor: e.target.value })
              }
              className="h-5 w-7 cursor-pointer rounded border border-orbit-border bg-transparent p-0"
            />
            <span className="font-mono text-[10px] text-orbit-text">
              {materials.lensColor.toUpperCase()}
            </span>
          </label>
        </div>
      </div>
    </div>
  );
};
