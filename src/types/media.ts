export type MediaKind = 'none' | 'image' | 'video';

export type MediaFitMode = 'cover' | 'contain' | 'stretch';

export interface ScreenMediaState {
  kind: MediaKind;
  url: string | null;
  filePath: string | null;
  fileName: string | null;
  naturalWidth: number;
  naturalHeight: number;
  fitMode: MediaFitMode;
  scale: number;
  offsetX: number;
  offsetY: number;
  backgroundColor: string;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  loop: boolean;
}

export const SCREEN_ASPECT_RATIO = 0.658 / 1.434;
