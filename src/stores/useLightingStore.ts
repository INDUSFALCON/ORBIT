import { create } from 'zustand';
import {
  LIGHTING_PRESETS,
  type LightingPresetId,
  type LightingSettings,
} from '@/types/lighting';

interface LightingActions {
  applyPreset: (preset: LightingPresetId) => void;
  updateLighting: (partial: Partial<LightingSettings>) => void;
  resetLighting: () => void;
}

const DEFAULT_LIGHTING: LightingSettings = {
  preset: 'studio',
  environmentIntensity: LIGHTING_PRESETS.studio.environmentIntensity,
  environmentRotationDeg: LIGHTING_PRESETS.studio.environmentRotationDeg,
  keyIntensity: LIGHTING_PRESETS.studio.keyIntensity,
  keyAzimuthDeg: LIGHTING_PRESETS.studio.keyAzimuthDeg,
  keyElevationDeg: LIGHTING_PRESETS.studio.keyElevationDeg,
  keyColor: LIGHTING_PRESETS.studio.keyColor,
  fillIntensity: LIGHTING_PRESETS.studio.fillIntensity,
  rimIntensity: LIGHTING_PRESETS.studio.rimIntensity,
  rimColor: LIGHTING_PRESETS.studio.rimColor,
  exposure: LIGHTING_PRESETS.studio.exposure,
  shadowIntensity: LIGHTING_PRESETS.studio.shadowIntensity,
  shadowSoftness: LIGHTING_PRESETS.studio.shadowSoftness,
};

export const useLightingStore = create<LightingSettings & LightingActions>((set) => ({
  ...DEFAULT_LIGHTING,

  applyPreset: (preset) => {
    const cfg = LIGHTING_PRESETS[preset];
    set({
      preset,
      environmentIntensity: cfg.environmentIntensity,
      environmentRotationDeg: cfg.environmentRotationDeg,
      keyIntensity: cfg.keyIntensity,
      keyAzimuthDeg: cfg.keyAzimuthDeg,
      keyElevationDeg: cfg.keyElevationDeg,
      keyColor: cfg.keyColor,
      fillIntensity: cfg.fillIntensity,
      rimIntensity: cfg.rimIntensity,
      rimColor: cfg.rimColor,
      exposure: cfg.exposure,
      shadowIntensity: cfg.shadowIntensity,
      shadowSoftness: cfg.shadowSoftness,
    });
  },

  updateLighting: (partial) => set(partial),

  resetLighting: () => set({ ...DEFAULT_LIGHTING }),
}));
