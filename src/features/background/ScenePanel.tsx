import React from 'react';
import { Sparkles } from 'lucide-react';
import { useBackgroundStore } from '@/stores/useBackgroundStore';
import { useLightingStore } from '@/stores/useLightingStore';
import { useMaterialsStore } from '@/stores/useMaterialsStore';

const STUDIO_MOODS = [
  {
    name: 'Violet Studio',
    description: 'Deep mesh violet stage with soft studio rim light',
    apply: () => {
      useLightingStore.getState().applyPreset('studio');
      useMaterialsStore.getState().applyPreset('black-titanium');
      useBackgroundStore.getState().updateBackground({
        type: 'mesh',
        colorA: '#130f26',
        colorB: '#3b1d6e',
        colorC: '#090910',
        darken: 0.15,
      });
    },
  },
  {
    name: 'Aurora Dark',
    description: 'Flowing aurora curtains with cool night rim light',
    apply: () => {
      useLightingStore.getState().applyPreset('night');
      useMaterialsStore.getState().applyPreset('natural-titanium');
      useBackgroundStore.getState().updateBackground({
        type: 'aurora',
        colorA: '#0f172a',
        colorB: '#7c3aed',
        colorC: '#06070c',
        darken: 0.1,
      });
    },
  },
  {
    name: 'Spotlight Stage',
    description: 'Crisp overhead beam for flagship product hero shots',
    apply: () => {
      useLightingStore.getState().applyPreset('city');
      useMaterialsStore.getState().applyPreset('chrome-studio');
      useBackgroundStore.getState().updateBackground({
        type: 'spotlight',
        colorA: '#1e1b4b',
        colorB: '#6d28d9',
        colorC: '#07070b',
        darken: 0.18,
      });
    },
  },
  {
    name: 'Warm Horizon',
    description: 'Sunset warmth with desert titanium finish',
    apply: () => {
      useLightingStore.getState().applyPreset('sunset');
      useMaterialsStore.getState().applyPreset('desert-titanium');
      useBackgroundStore.getState().updateBackground({
        type: 'horizon',
        colorA: '#2a1524',
        colorB: '#f97316',
        colorC: '#0a0810',
        darken: 0.2,
      });
    },
  },
];

export const ScenePanel: React.FC = () => {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="rounded-md border border-orbit-border-subtle bg-orbit-surface/70 p-3">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-orbit-text">
          <Sparkles className="h-3.5 w-3.5 text-orbit-accent" />
          <span>Curated Scene Moods</span>
        </div>
        <p className="mt-1 text-[11px] text-orbit-muted">
          Apply coordinated lighting, material, and background presets in one click. Fine-tune in the right inspector.
        </p>

        <div className="mt-3 flex flex-col gap-2">
          {STUDIO_MOODS.map((mood) => (
            <button
              key={mood.name}
              type="button"
              onClick={mood.apply}
              className="rounded-md border border-orbit-border bg-orbit-panel p-2.5 text-left transition-colors hover:border-orbit-accent/50 hover:bg-orbit-elevated"
            >
              <div className="text-xs font-medium text-orbit-text">
                {mood.name}
              </div>
              <div className="mt-0.5 text-[11px] text-orbit-muted">
                {mood.description}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
