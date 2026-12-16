import { create } from 'zustand';
import type { MediaFitMode, ScreenMediaState } from '@/types/media';

interface MediaStoreStateExtended extends ScreenMediaState {
  mediaError: string | null;
}

interface MediaStoreActions {
  setImageMedia: (payload: {
    url: string;
    filePath: string | null;
    fileName: string;
    naturalWidth: number;
    naturalHeight: number;
  }) => void;
  setVideoMedia: (payload: {
    url: string;
    filePath: string | null;
    fileName: string;
    naturalWidth: number;
    naturalHeight: number;
    duration: number;
  }) => void;
  clearMedia: () => void;
  setFitMode: (fitMode: MediaFitMode) => void;
  setScale: (scale: number) => void;
  setOffsetX: (offsetX: number) => void;
  setOffsetY: (offsetY: number) => void;
  setBackgroundColor: (color: string) => void;
  resetFraming: () => void;
  setVideoPlaying: (playing: boolean) => void;
  setVideoTime: (time: number) => void;
  setVideoDuration: (duration: number) => void;
  setVideoLoop: (loop: boolean) => void;
  setNaturalDimensions: (width: number, height: number) => void;
  setMediaError: (error: string | null) => void;
}

const INITIAL_MEDIA: MediaStoreStateExtended = {
  kind: 'none',
  url: null,
  filePath: null,
  fileName: null,
  naturalWidth: 1206,
  naturalHeight: 2622,
  fitMode: 'cover',
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  backgroundColor: '#090910',
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  loop: true,
  mediaError: null,
};

export const useMediaStore = create<MediaStoreStateExtended & MediaStoreActions>((set) => ({
  ...INITIAL_MEDIA,

  setImageMedia: ({ url, filePath, fileName, naturalWidth, naturalHeight }) =>
    set({
      kind: 'image',
      url,
      filePath,
      fileName,
      naturalWidth,
      naturalHeight,
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      mediaError: null,
    }),

  setVideoMedia: ({
    url,
    filePath,
    fileName,
    naturalWidth,
    naturalHeight,
    duration,
  }) =>
    set({
      kind: 'video',
      url,
      filePath,
      fileName,
      naturalWidth,
      naturalHeight,
      duration,
      currentTime: 0,
      isPlaying: true,
      mediaError: null,
    }),

  clearMedia: () => set({ ...INITIAL_MEDIA }),

  setFitMode: (fitMode) => set({ fitMode }),
  setScale: (scale) => set({ scale }),
  setOffsetX: (offsetX) => set({ offsetX }),
  setOffsetY: (offsetY) => set({ offsetY }),
  setBackgroundColor: (backgroundColor) => set({ backgroundColor }),

  resetFraming: () =>
    set({
      fitMode: 'cover',
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      backgroundColor: '#090910',
    }),

  setVideoPlaying: (isPlaying) => set({ isPlaying }),
  setVideoTime: (currentTime) => set({ currentTime }),
  setVideoDuration: (duration) => set({ duration }),
  setVideoLoop: (loop) => set({ loop }),
  setNaturalDimensions: (naturalWidth, naturalHeight) =>
    set({ naturalWidth, naturalHeight }),
  setMediaError: (mediaError) => set({ mediaError }),
}));
