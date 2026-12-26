import { create } from 'zustand';
import { useBackgroundStore } from '@/stores/useBackgroundStore';
import { useLightingStore } from '@/stores/useLightingStore';
import { useMaterialsStore } from '@/stores/useMaterialsStore';
import { useTimelineStore, type TrackMap } from '@/stores/useTimelineStore';
import { useViewportStore } from '@/stores/useViewportStore';
import type { BackgroundSettings } from '@/types/background';
import type { LightingSettings } from '@/types/lighting';
import type { MaterialSettings } from '@/types/materials';
import type { DeviceTransform } from '@/types/scene';

export interface SceneSnapshot {
  deviceTransform: DeviceTransform;
  lighting: LightingSettings;
  materials: MaterialSettings;
  background: BackgroundSettings;
  tracks: TrackMap;
}

const MAX_HISTORY = 40;

function captureSnapshot(): SceneSnapshot {
  const vp = useViewportStore.getState();
  const lt = useLightingStore.getState();
  const mat = useMaterialsStore.getState();
  const bg = useBackgroundStore.getState();
  const tl = useTimelineStore.getState();

  return {
    deviceTransform: structuredClone(vp.deviceTransform),
    lighting: {
      preset: lt.preset,
      environmentIntensity: lt.environmentIntensity,
      environmentRotationDeg: lt.environmentRotationDeg,
      keyIntensity: lt.keyIntensity,
      keyAzimuthDeg: lt.keyAzimuthDeg,
      keyElevationDeg: lt.keyElevationDeg,
      keyColor: lt.keyColor,
      fillIntensity: lt.fillIntensity,
      rimIntensity: lt.rimIntensity,
      rimColor: lt.rimColor,
      exposure: lt.exposure,
      shadowIntensity: lt.shadowIntensity,
      shadowSoftness: lt.shadowSoftness,
    },
    materials: {
      preset: mat.preset,
      frameColor: mat.frameColor,
      frameRoughness: mat.frameRoughness,
      frameMetalness: mat.frameMetalness,
      glassReflectivity: mat.glassReflectivity,
      screenBrightness: mat.screenBrightness,
      lensColor: mat.lensColor,
      lensRoughness: mat.lensRoughness,
    },
    background: {
      type: bg.type,
      colorA: bg.colorA,
      colorB: bg.colorB,
      colorC: bg.colorC,
      angleDeg: bg.angleDeg,
      scale: bg.scale,
      offsetX: bg.offsetX,
      offsetY: bg.offsetY,
      darken: bg.darken,
      imageUrl: bg.imageUrl,
      imageName: bg.imageName,
      hdriUrl: bg.hdriUrl,
      hdriName: bg.hdriName,
      hdriBlur: bg.hdriBlur,
      hdriIntensity: bg.hdriIntensity,
    },
    tracks: structuredClone(tl.tracks),
  };
}

function restoreSnapshot(snap: SceneSnapshot): void {
  useViewportStore.setState({
    deviceTransform: structuredClone(snap.deviceTransform),
  });
  useLightingStore.getState().updateLighting(snap.lighting);
  useMaterialsStore.getState().updateMaterials(snap.materials);
  useBackgroundStore.getState().updateBackground(snap.background);
  useTimelineStore.setState({ tracks: structuredClone(snap.tracks) });
}

interface HistoryState {
  past: SceneSnapshot[];
  future: SceneSnapshot[];
  present: SceneSnapshot | null;
  isApplying: boolean;

  initHistory: () => void;
  recordCurrentState: () => void;
  undo: () => void;
  redo: () => void;
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  past: [],
  future: [],
  present: null,
  isApplying: false,

  initHistory: () => set({ past: [], future: [], present: captureSnapshot() }),

  recordCurrentState: () => {
    if (get().isApplying) return;
    const prev = get().present;
    const next = captureSnapshot();
    if (!prev) {
      set({ present: next });
      return;
    }
    if (JSON.stringify(prev) === JSON.stringify(next)) return;
    set((s) => ({
      past: [...s.past.slice(-(MAX_HISTORY - 1)), prev],
      present: next,
      future: [],
    }));
  },

  undo: () => {
    const { past, present, future } = get();
    if (past.length === 0 || !present) return;
    const previous = past[past.length - 1];
    set({
      isApplying: true,
      past: past.slice(0, -1),
      present: previous,
      future: [present, ...future].slice(0, MAX_HISTORY),
    });
    restoreSnapshot(previous);
    set({ isApplying: false });
  },

  redo: () => {
    const { past, present, future } = get();
    if (future.length === 0 || !present) return;
    const next = future[0];
    set({
      isApplying: true,
      past: [...past, present].slice(-MAX_HISTORY),
      present: next,
      future: future.slice(1),
    });
    restoreSnapshot(next);
    set({ isApplying: false });
  },
}));
