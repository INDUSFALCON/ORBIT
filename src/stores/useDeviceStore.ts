import { create } from 'zustand';

export type DeviceSourceMode = 'calibration' | 'bundled-glb' | 'custom-glb';

interface DeviceState {
  sourceMode: DeviceSourceMode;
  modelUrl: string | null;
  modelName: string;
  meshNames: string[];
  selectedScreenMesh: string | null;
  isLoadingModel: boolean;
  modelError: string | null;

  setCustomModel: (modelUrl: string, modelName: string) => void;
  setBundledModel: (modelUrl: string, modelName: string) => void;
  resetToCalibration: () => void;
  setModelLoadedMetadata: (meshNames: string[], autoScreenMesh: string | null) => void;
  setSelectedScreenMesh: (meshName: string | null) => void;
  setLoadingModel: (loading: boolean) => void;
  setModelError: (error: string | null) => void;
}

export const useDeviceStore = create<DeviceState>((set) => ({
  sourceMode: 'calibration',
  modelUrl: null,
  modelName: 'Calibration Chassis (iPhone 17 Pro Proportions)',
  meshNames: [],
  selectedScreenMesh: null,
  isLoadingModel: false,
  modelError: null,

  setCustomModel: (modelUrl, modelName) =>
    set({
      sourceMode: 'custom-glb',
      modelUrl,
      modelName,
      meshNames: [],
      selectedScreenMesh: null,
      isLoadingModel: true,
      modelError: null,
    }),

  setBundledModel: (modelUrl, modelName) =>
    set({
      sourceMode: 'bundled-glb',
      modelUrl,
      modelName,
      meshNames: [],
      selectedScreenMesh: null,
      isLoadingModel: true,
      modelError: null,
    }),

  resetToCalibration: () =>
    set({
      sourceMode: 'calibration',
      modelUrl: null,
      modelName: 'Calibration Chassis (iPhone 17 Pro Proportions)',
      meshNames: [],
      selectedScreenMesh: null,
      isLoadingModel: false,
      modelError: null,
    }),

  setModelLoadedMetadata: (meshNames, autoScreenMesh) =>
    set({
      meshNames,
      selectedScreenMesh: autoScreenMesh,
      isLoadingModel: false,
      modelError: null,
    }),

  setSelectedScreenMesh: (meshName) => set({ selectedScreenMesh: meshName }),

  setLoadingModel: (loading) => set({ isLoadingModel: loading }),

  setModelError: (error) =>
    set({
      modelError: error,
      isLoadingModel: false,
    }),
}));
