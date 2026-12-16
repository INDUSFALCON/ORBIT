export type Vec3 = [number, number, number];

export type CameraPresetId = 'hero' | 'front' | 'back' | 'left' | 'right' | 'angled';

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: Vec3;
  target: Vec3;
  fov: number;
}

export interface DeviceTransform {
  position: Vec3;
  rotationDeg: Vec3;
  scale: number;
}

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPreset> = {
  hero: {
    id: 'hero',
    label: 'Hero',
    position: [1.35, 0.35, 3.1],
    target: [0, 0, 0],
    fov: 34,
  },
  front: {
    id: 'front',
    label: 'Front',
    position: [0, 0, 3.2],
    target: [0, 0, 0],
    fov: 34,
  },
  back: {
    id: 'back',
    label: 'Back',
    position: [0, 0, -3.2],
    target: [0, 0, 0],
    fov: 34,
  },
  left: {
    id: 'left',
    label: 'Left',
    position: [-3.2, 0.1, 0],
    target: [0, 0, 0],
    fov: 34,
  },
  right: {
    id: 'right',
    label: 'Right',
    position: [3.2, 0.1, 0],
    target: [0, 0, 0],
    fov: 34,
  },
  angled: {
    id: 'angled',
    label: 'Angled',
    position: [-1.8, 0.75, 2.7],
    target: [0, 0, 0],
    fov: 34,
  },
};
