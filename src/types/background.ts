export type BackgroundType =
  | 'solid'
  | 'linear'
  | 'radial'
  | 'mesh'
  | 'aurora'
  | 'spotlight'
  | 'horizon'
  | 'image'
  | 'hdri';

export interface BackgroundSettings {
  type: BackgroundType;
  colorA: string;
  colorB: string;
  colorC: string;
  angleDeg: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  darken: number;
  imageUrl: string | null;
  imageName: string | null;
  hdriUrl: string | null;
  hdriName: string | null;
  hdriBlur: number;
  hdriIntensity: number;
}
