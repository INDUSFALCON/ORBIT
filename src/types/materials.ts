export type MaterialPresetId =
  | 'natural-titanium'
  | 'black-titanium'
  | 'white-titanium'
  | 'desert-titanium'
  | 'matte-stealth'
  | 'chrome-studio';

export interface MaterialSettings {
  preset: MaterialPresetId;
  frameColor: string;
  frameRoughness: number;
  frameMetalness: number;
  glassReflectivity: number;
  screenBrightness: number;
  lensColor: string;
  lensRoughness: number;
}

export interface MaterialPresetConfig extends Omit<MaterialSettings, 'preset'> {
  id: MaterialPresetId;
  label: string;
}

export const MATERIAL_PRESETS: Record<MaterialPresetId, MaterialPresetConfig> = {
  'natural-titanium': {
    id: 'natural-titanium',
    label: 'Natural Ti',
    frameColor: '#8d8881',
    frameRoughness: 0.28,
    frameMetalness: 0.9,
    glassReflectivity: 0.08,
    screenBrightness: 1.0,
    lensColor: '#070914',
    lensRoughness: 0.04,
  },
  'black-titanium': {
    id: 'black-titanium',
    label: 'Black Ti',
    frameColor: '#2b2b34',
    frameRoughness: 0.26,
    frameMetalness: 0.88,
    glassReflectivity: 0.08,
    screenBrightness: 1.0,
    lensColor: '#05060c',
    lensRoughness: 0.04,
  },
  'white-titanium': {
    id: 'white-titanium',
    label: 'White Ti',
    frameColor: '#d9d8d3',
    frameRoughness: 0.24,
    frameMetalness: 0.85,
    glassReflectivity: 0.09,
    screenBrightness: 1.0,
    lensColor: '#0a0d18',
    lensRoughness: 0.04,
  },
  'desert-titanium': {
    id: 'desert-titanium',
    label: 'Desert Ti',
    frameColor: '#bfa48f',
    frameRoughness: 0.27,
    frameMetalness: 0.88,
    glassReflectivity: 0.08,
    screenBrightness: 1.0,
    lensColor: '#080912',
    lensRoughness: 0.04,
  },
  'matte-stealth': {
    id: 'matte-stealth',
    label: 'Stealth',
    frameColor: '#17171c',
    frameRoughness: 0.65,
    frameMetalness: 0.35,
    glassReflectivity: 0.04,
    screenBrightness: 1.0,
    lensColor: '#040408',
    lensRoughness: 0.1,
  },
  'chrome-studio': {
    id: 'chrome-studio',
    label: 'Chrome',
    frameColor: '#e4e4ec',
    frameRoughness: 0.08,
    frameMetalness: 1.0,
    glassReflectivity: 0.14,
    screenBrightness: 1.0,
    lensColor: '#0c1020',
    lensRoughness: 0.02,
  },
};
