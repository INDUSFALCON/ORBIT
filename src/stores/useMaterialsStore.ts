import { create } from 'zustand';
import {
  MATERIAL_PRESETS,
  type MaterialPresetId,
  type MaterialSettings,
} from '@/types/materials';

interface MaterialActions {
  applyPreset: (preset: MaterialPresetId) => void;
  updateMaterials: (partial: Partial<MaterialSettings>) => void;
  resetMaterials: () => void;
}

const DEFAULT_MATERIALS: MaterialSettings = {
  preset: 'black-titanium',
  frameColor: MATERIAL_PRESETS['black-titanium'].frameColor,
  frameRoughness: MATERIAL_PRESETS['black-titanium'].frameRoughness,
  frameMetalness: MATERIAL_PRESETS['black-titanium'].frameMetalness,
  glassReflectivity: MATERIAL_PRESETS['black-titanium'].glassReflectivity,
  screenBrightness: MATERIAL_PRESETS['black-titanium'].screenBrightness,
  lensColor: MATERIAL_PRESETS['black-titanium'].lensColor,
  lensRoughness: MATERIAL_PRESETS['black-titanium'].lensRoughness,
};

export const useMaterialsStore = create<MaterialSettings & MaterialActions>((set) => ({
  ...DEFAULT_MATERIALS,

  applyPreset: (preset) => {
    const cfg = MATERIAL_PRESETS[preset];
    set({
      preset,
      frameColor: cfg.frameColor,
      frameRoughness: cfg.frameRoughness,
      frameMetalness: cfg.frameMetalness,
      glassReflectivity: cfg.glassReflectivity,
      screenBrightness: cfg.screenBrightness,
      lensColor: cfg.lensColor,
      lensRoughness: cfg.lensRoughness,
    });
  },

  updateMaterials: (partial) => set(partial),

  resetMaterials: () => set({ ...DEFAULT_MATERIALS }),
}));
