import { create } from 'zustand';
import type { CameraPresetId, DeviceTransform, Vec3 } from '@/types/scene';

interface ViewportState {
  activePreset: CameraPresetId;
  cameraTransitionId: number;
  showGrid: boolean;
  deviceTransform: DeviceTransform;
  applyCameraPreset: (preset: CameraPresetId) => void;
  resetCamera: () => void;
  toggleGrid: () => void;
  setDevicePosition: (axis: 0 | 1 | 2, value: number) => void;
  setDeviceRotationDeg: (axis: 0 | 1 | 2, value: number) => void;
  setDeviceScale: (scale: number) => void;
  resetDeviceTransform: () => void;
}

const DEFAULT_TRANSFORM: DeviceTransform = {
  position: [0, 0, 0],
  rotationDeg: [0, 0, 0],
  scale: 1,
};

export const useViewportStore = create<ViewportState>((set) => ({
  activePreset: 'hero',
  cameraTransitionId: 0,
  showGrid: true,
  deviceTransform: {
    position: [...DEFAULT_TRANSFORM.position] as Vec3,
    rotationDeg: [...DEFAULT_TRANSFORM.rotationDeg] as Vec3,
    scale: DEFAULT_TRANSFORM.scale,
  },

  applyCameraPreset: (preset) =>
    set((state) => ({
      activePreset: preset,
      cameraTransitionId: state.cameraTransitionId + 1,
    })),

  resetCamera: () =>
    set((state) => ({
      activePreset: 'hero',
      cameraTransitionId: state.cameraTransitionId + 1,
    })),

  toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),

  setDevicePosition: (axis, value) =>
    set((state) => {
      const next = [...state.deviceTransform.position] as Vec3;
      next[axis] = value;
      return {
        deviceTransform: { ...state.deviceTransform, position: next },
      };
    }),

  setDeviceRotationDeg: (axis, value) =>
    set((state) => {
      const next = [...state.deviceTransform.rotationDeg] as Vec3;
      next[axis] = value;
      return {
        deviceTransform: { ...state.deviceTransform, rotationDeg: next },
      };
    }),

  setDeviceScale: (scale) =>
    set((state) => ({
      deviceTransform: { ...state.deviceTransform, scale },
    })),

  resetDeviceTransform: () =>
    set({
      deviceTransform: {
        position: [...DEFAULT_TRANSFORM.position] as Vec3,
        rotationDeg: [...DEFAULT_TRANSFORM.rotationDeg] as Vec3,
        scale: DEFAULT_TRANSFORM.scale,
      },
    }),
}));
