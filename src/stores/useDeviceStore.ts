import { create } from 'zustand';

export type DeviceSourceMode = 'calibration' | 'bundled-glb' | 'custom-glb';
export type ScreenUvMode = 'auto' | 'planar' | 'original';

export interface DeviceMeshEntry {
  id: string;
  label: string;
  materialName: string;
}

interface DeviceState {
  sourceMode: DeviceSourceMode;
  modelUrl: string | null;
  modelName: string;
  meshEntries: DeviceMeshEntry[];
  selectedScreenMesh: string | null;
  isPickingScreenMesh: boolean;
  screenUvMode: ScreenUvMode;
  screenFlipX: boolean;
  screenFlipY: boolean;
  screenRotate90: boolean;
  isLoadingModel: boolean;
  modelError: string | null;

  setCustomModel: (modelUrl: string, modelName: string) => void;
  setBundledModel: (modelUrl: string, modelName: string) => void;
  resetToCalibration: () => void;
  setModelLoadedMetadata: (
    meshEntries: DeviceMeshEntry[],
    autoScreenMesh: string | null,
  ) => void;
  setSelectedScreenMesh: (meshId: string | null) => void;
  setPickingScreenMesh: (picking: boolean) => void;
  setScreenUvMode: (mode: ScreenUvMode) => void;
  setScreenFlipX: (flip: boolean) => void;
  setScreenFlipY: (flip: boolean) => void;
  setScreenRotate90: (rot: boolean) => void;
  setLoadingModel: (loading: boolean) => void;
  setModelError: (error: string | null) => void;
}

export const useDeviceStore = create<DeviceState>((set) => ({
  sourceMode: 'calibration',
  modelUrl: null,
  modelName: 'Calibration Chassis (iPhone 17 Pro Proportions)',
  meshEntries: [],
  selectedScreenMesh: null,
  isPickingScreenMesh: false,
  screenUvMode: 'auto',
  screenFlipX: false,
  screenFlipY: false,
  screenRotate90: false,
  isLoadingModel: false,
  modelError: null,

  setCustomModel: (modelUrl, modelName) =>
    set({
      sourceMode: 'custom-glb',
      modelUrl,
      modelName,
      meshEntries: [],
      selectedScreenMesh: null,
      isPickingScreenMesh: false,
      isLoadingModel: true,
      modelError: null,
    }),

  setBundledModel: (modelUrl, modelName) =>
    set({
      sourceMode: 'bundled-glb',
      modelUrl,
      modelName,
      meshEntries: [],
      selectedScreenMesh: null,
      isPickingScreenMesh: false,
      isLoadingModel: true,
      modelError: null,
    }),

  resetToCalibration: () =>
    set({
      sourceMode: 'calibration',
      modelUrl: null,
      modelName: 'Calibration Chassis (iPhone 17 Pro Proportions)',
      meshEntries: [],
      selectedScreenMesh: null,
      isPickingScreenMesh: false,
      isLoadingModel: false,
      modelError: null,
    }),

  setModelLoadedMetadata: (meshEntries, autoScreenMesh) =>
    set({
      meshEntries,
      selectedScreenMesh: autoScreenMesh,
      isLoadingModel: false,
      modelError: null,
    }),

  setSelectedScreenMesh: (meshId) =>
    set({ selectedScreenMesh: meshId, isPickingScreenMesh: false }),

  setPickingScreenMesh: (isPickingScreenMesh) => set({ isPickingScreenMesh }),

  setScreenUvMode: (screenUvMode) => set({ screenUvMode }),
  setScreenFlipX: (screenFlipX) => set({ screenFlipX }),
  setScreenFlipY: (screenFlipY) => set({ screenFlipY }),
  setScreenRotate90: (screenRotate90) => set({ screenRotate90 }),

  setLoadingModel: (loading) => set({ isLoadingModel: loading }),

  setModelError: (error) =>
    set({
      modelError: error,
      isLoadingModel: false,
    }),
}));
