import React from 'react';
import { ImagePlus, Sparkles } from 'lucide-react';
import { SliderControl } from '@/components/controls/SliderControl';
import { orbitClient } from '@/services/orbitApi';
import { useBackgroundStore } from '@/stores/useBackgroundStore';
import type { BackgroundType } from '@/types/background';

const BG_TYPES: { id: BackgroundType; label: string }[] = [
  { id: 'solid', label: 'Solid' },
  { id: 'linear', label: 'Linear' },
  { id: 'radial', label: 'Radial' },
  { id: 'mesh', label: 'Mesh' },
  { id: 'aurora', label: 'Aurora' },
  { id: 'spotlight', label: 'Spotlight' },
  { id: 'horizon', label: 'Horizon' },
  { id: 'image', label: 'Image' },
  { id: 'hdri', label: 'HDRI' },
];

export const BackgroundPanel: React.FC = () => {
  const bg = useBackgroundStore();

  const handleImportImage = async () => {
    const file = await orbitClient.openMediaDialog('image');
    if (!file) return;
    bg.setCustomImage(file.mediaUrl, file.fileName);
  };

  const handleImportHdri = async () => {
    const file = await orbitClient.openMediaDialog('hdri');
    if (!file) return;
    bg.setHdriFile(file.mediaUrl, file.fileName);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Mode Grid */}
      <div className="rounded-md border border-orbit-border-subtle bg-orbit-panel p-2.5">
        <span className="text-[11px] font-medium text-orbit-text">
          Backdrop Style
        </span>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {BG_TYPES.map((item) => {
            const isActive = bg.type === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => bg.setBackgroundType(item.id)}
                className={`rounded px-2 py-1.5 text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'bg-orbit-accent-soft text-orbit-accent ring-1 ring-orbit-accent/40'
                    : 'bg-orbit-surface text-orbit-muted hover:bg-orbit-elevated hover:text-orbit-text'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Image / HDRI Import */}
      {bg.type === 'image' && (
        <div className="rounded-md border border-orbit-border-subtle bg-orbit-panel p-3">
          <span className="text-[11px] font-medium text-orbit-text">
            Custom Background Image
          </span>
          <p className="mt-1 truncate text-[11px] text-orbit-muted">
            {bg.imageName ?? 'No image selected'}
          </p>
          <button
            type="button"
            onClick={() => void handleImportImage()}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded bg-orbit-accent px-2.5 py-1.5 text-xs font-medium text-white hover:bg-orbit-accent-hover"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            <span>Select Background Image</span>
          </button>
        </div>
      )}

      {bg.type === 'hdri' && (
        <div className="flex flex-col gap-2.5 rounded-md border border-orbit-border-subtle bg-orbit-panel p-3">
          <span className="text-[11px] font-medium text-orbit-text">
            HDRI Environment Backdrop
          </span>
          <p className="truncate text-[11px] text-orbit-muted">
            {bg.hdriName ?? 'No .hdr / .exr file selected'}
          </p>
          <button
            type="button"
            onClick={() => void handleImportHdri()}
            className="flex w-full items-center justify-center gap-1.5 rounded bg-orbit-accent px-2.5 py-1.5 text-xs font-medium text-white hover:bg-orbit-accent-hover"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Import HDR / EXR</span>
          </button>
          <SliderControl
            label="HDRI Blur"
            value={bg.hdriBlur}
            min={0}
            max={1}
            step={0.01}
            defaultValue={0.15}
            onChange={(v) => bg.updateBackground({ hdriBlur: v })}
          />
          <SliderControl
            label="HDRI Brightness"
            value={bg.hdriIntensity}
            min={0.2}
            max={2.5}
            step={0.02}
            defaultValue={1.0}
            onChange={(v) => bg.updateBackground({ hdriIntensity: v })}
          />
        </div>
      )}

      {/* Color Palette */}
      {bg.type !== 'hdri' && bg.type !== 'image' && (
        <div className="flex flex-col gap-2 rounded-md border border-orbit-border-subtle bg-orbit-panel p-3">
          <span className="text-[11px] font-medium text-orbit-text">
            Palette
          </span>
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-orbit-muted">Primary</span>
            <label className="flex cursor-pointer items-center gap-1.5">
              <input
                type="color"
                value={bg.colorA}
                onChange={(e) => bg.updateBackground({ colorA: e.target.value })}
                className="h-5 w-7 cursor-pointer rounded border border-orbit-border bg-transparent p-0"
              />
              <span className="font-mono text-[10px] text-orbit-text">
                {bg.colorA.toUpperCase()}
              </span>
            </label>
          </div>
          {bg.type !== 'solid' && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-orbit-muted">Accent</span>
                <label className="flex cursor-pointer items-center gap-1.5">
                  <input
                    type="color"
                    value={bg.colorB}
                    onChange={(e) =>
                      bg.updateBackground({ colorB: e.target.value })
                    }
                    className="h-5 w-7 cursor-pointer rounded border border-orbit-border bg-transparent p-0"
                  />
                  <span className="font-mono text-[10px] text-orbit-text">
                    {bg.colorB.toUpperCase()}
                  </span>
                </label>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-orbit-muted">Shadow / Base</span>
                <label className="flex cursor-pointer items-center gap-1.5">
                  <input
                    type="color"
                    value={bg.colorC}
                    onChange={(e) =>
                      bg.updateBackground({ colorC: e.target.value })
                    }
                    className="h-5 w-7 cursor-pointer rounded border border-orbit-border bg-transparent p-0"
                  />
                  <span className="font-mono text-[10px] text-orbit-text">
                    {bg.colorC.toUpperCase()}
                  </span>
                </label>
              </div>
            </>
          )}
        </div>
      )}

      {/* Backdrop Transform & Darken */}
      <div className="flex flex-col gap-2.5 rounded-md border border-orbit-border-subtle bg-orbit-panel p-3">
        <span className="text-[11px] font-medium text-orbit-text">
          Backdrop Framing
        </span>
        <SliderControl
          label="Darken"
          value={bg.darken}
          min={0}
          max={0.9}
          step={0.01}
          defaultValue={0.15}
          onChange={(v) => bg.updateBackground({ darken: v })}
        />
        {bg.type !== 'solid' && bg.type !== 'hdri' && (
          <>
            <SliderControl
              label="Rotation"
              value={bg.angleDeg}
              min={0}
              max={360}
              step={1}
              unit="°"
              defaultValue={135}
              onChange={(v) => bg.updateBackground({ angleDeg: v })}
            />
            <SliderControl
              label="Scale"
              value={bg.scale}
              min={0.4}
              max={2.5}
              step={0.02}
              unit="×"
              defaultValue={1.0}
              onChange={(v) => bg.updateBackground({ scale: v })}
            />
            <SliderControl
              label="Offset X"
              value={bg.offsetX}
              min={-1}
              max={1}
              step={0.01}
              defaultValue={0}
              onChange={(v) => bg.updateBackground({ offsetX: v })}
            />
            <SliderControl
              label="Offset Y"
              value={bg.offsetY}
              min={-1}
              max={1}
              step={0.01}
              defaultValue={0}
              onChange={(v) => bg.updateBackground({ offsetY: v })}
            />
          </>
        )}
      </div>
    </div>
  );
};
