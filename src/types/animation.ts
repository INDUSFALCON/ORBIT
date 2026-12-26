export type EasingType =
  | 'linear'
  | 'easeIn'
  | 'easeOut'
  | 'easeInOut'
  | 'expoOut'
  | 'backOut';

export type AnimTrackId =
  | 'device.posX'
  | 'device.posY'
  | 'device.posZ'
  | 'device.rotX'
  | 'device.rotY'
  | 'device.rotZ'
  | 'device.scale'
  | 'camera.posX'
  | 'camera.posY'
  | 'camera.posZ'
  | 'camera.targetX'
  | 'camera.targetY'
  | 'camera.targetZ'
  | 'lighting.keyIntensity'
  | 'lighting.keyAzimuthDeg'
  | 'lighting.rimIntensity'
  | 'lighting.exposure'
  | 'background.angleDeg'
  | 'background.darken'
  | 'background.scale'
  | 'screen.scale'
  | 'screen.offsetX'
  | 'screen.offsetY';

export type FpsOption = 24 | 30 | 60;

export interface Keyframe {
  id: string;
  time: number;
  value: number;
  easing: EasingType;
}

export type TrackMap = Partial<Record<AnimTrackId, Keyframe[]>>;

export interface TrackDefinition {
  id: AnimTrackId;
  label: string;
  group: 'Device' | 'Camera' | 'Lighting' | 'Background' | 'Screen';
  step: number;
  unit?: string;
}

export const TRACK_DEFINITIONS: TrackDefinition[] = [
  { id: 'device.posX', label: 'Device Pos X', group: 'Device', step: 0.01 },
  { id: 'device.posY', label: 'Device Pos Y', group: 'Device', step: 0.01 },
  { id: 'device.posZ', label: 'Device Pos Z', group: 'Device', step: 0.01 },
  { id: 'device.rotX', label: 'Device Pitch X', group: 'Device', step: 1, unit: '°' },
  { id: 'device.rotY', label: 'Device Yaw Y', group: 'Device', step: 1, unit: '°' },
  { id: 'device.rotZ', label: 'Device Roll Z', group: 'Device', step: 1, unit: '°' },
  { id: 'device.scale', label: 'Device Scale', group: 'Device', step: 0.01, unit: '×' },
  { id: 'camera.posX', label: 'Camera Pos X', group: 'Camera', step: 0.05 },
  { id: 'camera.posY', label: 'Camera Pos Y', group: 'Camera', step: 0.05 },
  { id: 'camera.posZ', label: 'Camera Pos Z', group: 'Camera', step: 0.05 },
  { id: 'camera.targetX', label: 'Target X', group: 'Camera', step: 0.05 },
  { id: 'camera.targetY', label: 'Target Y', group: 'Camera', step: 0.05 },
  { id: 'camera.targetZ', label: 'Target Z', group: 'Camera', step: 0.05 },
  { id: 'lighting.keyIntensity', label: 'Key Intensity', group: 'Lighting', step: 0.05 },
  { id: 'lighting.keyAzimuthDeg', label: 'Key Angle', group: 'Lighting', step: 1, unit: '°' },
  { id: 'lighting.rimIntensity', label: 'Rim Intensity', group: 'Lighting', step: 0.05 },
  { id: 'lighting.exposure', label: 'Exposure', group: 'Lighting', step: 0.02 },
  { id: 'background.angleDeg', label: 'BG Angle', group: 'Background', step: 1, unit: '°' },
  { id: 'background.darken', label: 'BG Darken', group: 'Background', step: 0.01 },
  { id: 'background.scale', label: 'BG Scale', group: 'Background', step: 0.02, unit: '×' },
  { id: 'screen.scale', label: 'Screen Zoom', group: 'Screen', step: 0.01, unit: '×' },
  { id: 'screen.offsetX', label: 'Screen Offset X', group: 'Screen', step: 0.01 },
  { id: 'screen.offsetY', label: 'Screen Offset Y', group: 'Screen', step: 0.01 },
];
