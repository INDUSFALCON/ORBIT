import { create } from 'zustand';
import type { BackgroundSettings, BackgroundType } from '@/types/background';

interface BackgroundActions {
  setBackgroundType: (type: BackgroundType) => void;
  updateBackground: (partial: Partial<BackgroundSettings>) => void;
  setCustomImage: (url: string, fileName: string) => void;
  setHdriFile: (url: string, fileName: string) => void;
  resetBackground: () => void;
}

const DEFAULT_BACKGROUND: BackgroundSettings = {
  type: 'mesh',
  colorA: '#130f26',
  colorB: '#3b1d6e',
  colorC: '#090910',
  angleDeg: 135,
  scale: 1.0,
  offsetX: 0,
  offsetY: 0,
  darken: 0.15,
  imageUrl: null,
  imageName: null,
  hdriUrl: null,
  hdriName: null,
  hdriBlur: 0.15,
  hdriIntensity: 1.0,
};

export const useBackgroundStore = create<BackgroundSettings & BackgroundActions>(
  (set) => ({
    ...DEFAULT_BACKGROUND,

    setBackgroundType: (type) => set({ type }),
    updateBackground: (partial) => set(partial),
    setCustomImage: (imageUrl, imageName) =>
      set({ type: 'image', imageUrl, imageName }),
    setHdriFile: (hdriUrl, hdriName) =>
      set({ type: 'hdri', hdriUrl, hdriName }),
    resetBackground: () => set({ ...DEFAULT_BACKGROUND }),
  }),
);
