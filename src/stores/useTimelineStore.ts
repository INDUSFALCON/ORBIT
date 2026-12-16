import { create } from 'zustand';
import { useBackgroundStore } from '@/stores/useBackgroundStore';
import { useLightingStore } from '@/stores/useLightingStore';
import { useMediaStore } from '@/stores/useMediaStore';
import { useViewportStore } from '@/stores/useViewportStore';
import { cameraBridge } from '@/three/cameraBridge';
import type { AnimTrackId, EasingType, Keyframe } from '@/types/animation';
import type { Vec3 } from '@/types/scene';
import { evaluateTrackValue } from '@/utils/keyframeEvaluator';

export type FpsOption = 24 | 30 | 60;

export type TrackMap = Partial<Record<AnimTrackId, Keyframe[]>>;

interface SelectedKeyframeRef {
  trackId: AnimTrackId;
  keyframeId: string;
}

interface TimelineState {
  duration: number;
  fps: FpsOption;
  currentTime: number;
  isPlaying: boolean;
  loop: boolean;
  syncScreenVideo: boolean;
  tracks: TrackMap;
  selectedKeyframe: SelectedKeyframeRef | null;

  setPlaying: (playing: boolean) => void;
  togglePlaying: () => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setFps: (fps: FpsOption) => void;
  setLoop: (loop: boolean) => void;
  setSyncScreenVideo: (sync: boolean) => void;
  selectKeyframe: (ref: SelectedKeyframeRef | null) => void;

  addOrUpdateKeyframe: (
    trackId: AnimTrackId,
    time: number,
    value: number,
    easing?: EasingType,
  ) => void;
  updateSelectedKeyframe: (partial: { value?: number; easing?: EasingType; time?: number }) => void;
  deleteKeyframe: (trackId: AnimTrackId, keyframeId: string) => void;
  clearTrack: (trackId: AnimTrackId) => void;
  clearAllKeyframes: () => void;

  keyframeCurrentDevicePose: () => void;
  keyframeCurrentCamera: () => void;
  keyframeCurrentLighting: () => void;
  keyframeCurrentBackground: () => void;
  applyMotionPreset: (
    preset: 'hero-float' | 'spin-360' | 'zoom-reveal' | 'dolly-sweep',
  ) => void;
  loadTracksSnapshot: (snapshot: {
    duration: number;
    fps: FpsOption;
    tracks: TrackMap;
  }) => void;
}

let keyCounter = 1;
function makeKeyId(): string {
  keyCounter += 1;
  return `kf_${Date.now().toString(36)}_${keyCounter}`;
}

export function getCurrentTrackValue(trackId: AnimTrackId): number {
  const vp = useViewportStore.getState();
  const lt = useLightingStore.getState();
  const bg = useBackgroundStore.getState();
  const md = useMediaStore.getState();
  const cam = cameraBridge.getPose();

  switch (trackId) {
    case 'device.posX':
      return vp.deviceTransform.position[0];
    case 'device.posY':
      return vp.deviceTransform.position[1];
    case 'device.posZ':
      return vp.deviceTransform.position[2];
    case 'device.rotX':
      return vp.deviceTransform.rotationDeg[0];
    case 'device.rotY':
      return vp.deviceTransform.rotationDeg[1];
    case 'device.rotZ':
      return vp.deviceTransform.rotationDeg[2];
    case 'device.scale':
      return vp.deviceTransform.scale;
    case 'camera.posX':
      return cam.position[0];
    case 'camera.posY':
      return cam.position[1];
    case 'camera.posZ':
      return cam.position[2];
    case 'camera.targetX':
      return cam.target[0];
    case 'camera.targetY':
      return cam.target[1];
    case 'camera.targetZ':
      return cam.target[2];
    case 'lighting.keyIntensity':
      return lt.keyIntensity;
    case 'lighting.keyAzimuthDeg':
      return lt.keyAzimuthDeg;
    case 'lighting.rimIntensity':
      return lt.rimIntensity;
    case 'lighting.exposure':
      return lt.exposure;
    case 'background.angleDeg':
      return bg.angleDeg;
    case 'background.darken':
      return bg.darken;
    case 'background.scale':
      return bg.scale;
    case 'screen.scale':
      return md.scale;
    case 'screen.offsetX':
      return md.offsetX;
    case 'screen.offsetY':
      return md.offsetY;
  }
}

/**
 * Applies all active timeline tracks deterministically at timestamp `time`.
 * Used by playback, interactive scrubbing, and Milestone 10 frame-based export.
 */
export function applyTimelineStateAtTime(time: number): void {
  const { tracks } = useTimelineStore.getState();
  const activeIds = Object.keys(tracks) as AnimTrackId[];
  if (activeIds.length === 0) return;

  const vp = useViewportStore.getState();
  const nextPos = [...vp.deviceTransform.position] as Vec3;
  const nextRot = [...vp.deviceTransform.rotationDeg] as Vec3;
  let nextScale = vp.deviceTransform.scale;
  let deviceDirty = false;

  const camPose = cameraBridge.getPose();
  const nextCamPos = [...camPose.position] as Vec3;
  const nextCamTarget = [...camPose.target] as Vec3;
  let camDirty = false;

  const lt = useLightingStore.getState();
  const ltPatch: Partial<typeof lt> = {};
  let ltDirty = false;

  const bg = useBackgroundStore.getState();
  const bgPatch: Partial<typeof bg> = {};
  let bgDirty = false;

  const md = useMediaStore.getState();

  for (const id of activeIds) {
    const kfs = tracks[id];
    if (!kfs || kfs.length === 0) continue;

    switch (id) {
      case 'device.posX':
        nextPos[0] = evaluateTrackValue(kfs, time, nextPos[0]);
        deviceDirty = true;
        break;
      case 'device.posY':
        nextPos[1] = evaluateTrackValue(kfs, time, nextPos[1]);
        deviceDirty = true;
        break;
      case 'device.posZ':
        nextPos[2] = evaluateTrackValue(kfs, time, nextPos[2]);
        deviceDirty = true;
        break;
      case 'device.rotX':
        nextRot[0] = evaluateTrackValue(kfs, time, nextRot[0]);
        deviceDirty = true;
        break;
      case 'device.rotY':
        nextRot[1] = evaluateTrackValue(kfs, time, nextRot[1]);
        deviceDirty = true;
        break;
      case 'device.rotZ':
        nextRot[2] = evaluateTrackValue(kfs, time, nextRot[2]);
        deviceDirty = true;
        break;
      case 'device.scale':
        nextScale = evaluateTrackValue(kfs, time, nextScale);
        deviceDirty = true;
        break;
      case 'camera.posX':
        nextCamPos[0] = evaluateTrackValue(kfs, time, nextCamPos[0]);
        camDirty = true;
        break;
      case 'camera.posY':
        nextCamPos[1] = evaluateTrackValue(kfs, time, nextCamPos[1]);
        camDirty = true;
        break;
      case 'camera.posZ':
        nextCamPos[2] = evaluateTrackValue(kfs, time, nextCamPos[2]);
        camDirty = true;
        break;
      case 'camera.targetX':
        nextCamTarget[0] = evaluateTrackValue(kfs, time, nextCamTarget[0]);
        camDirty = true;
        break;
      case 'camera.targetY':
        nextCamTarget[1] = evaluateTrackValue(kfs, time, nextCamTarget[1]);
        camDirty = true;
        break;
      case 'camera.targetZ':
        nextCamTarget[2] = evaluateTrackValue(kfs, time, nextCamTarget[2]);
        camDirty = true;
        break;
      case 'lighting.keyIntensity':
        ltPatch.keyIntensity = evaluateTrackValue(kfs, time, lt.keyIntensity);
        ltDirty = true;
        break;
      case 'lighting.keyAzimuthDeg':
        ltPatch.keyAzimuthDeg = evaluateTrackValue(kfs, time, lt.keyAzimuthDeg);
        ltDirty = true;
        break;
      case 'lighting.rimIntensity':
        ltPatch.rimIntensity = evaluateTrackValue(kfs, time, lt.rimIntensity);
        ltDirty = true;
        break;
      case 'lighting.exposure':
        ltPatch.exposure = evaluateTrackValue(kfs, time, lt.exposure);
        ltDirty = true;
        break;
      case 'background.angleDeg':
        bgPatch.angleDeg = evaluateTrackValue(kfs, time, bg.angleDeg);
        bgDirty = true;
        break;
      case 'background.darken':
        bgPatch.darken = evaluateTrackValue(kfs, time, bg.darken);
        bgDirty = true;
        break;
      case 'background.scale':
        bgPatch.scale = evaluateTrackValue(kfs, time, bg.scale);
        bgDirty = true;
        break;
      case 'screen.scale':
        md.setScale(evaluateTrackValue(kfs, time, md.scale));
        break;
      case 'screen.offsetX':
        md.setOffsetX(evaluateTrackValue(kfs, time, md.offsetX));
        break;
      case 'screen.offsetY':
        md.setOffsetY(evaluateTrackValue(kfs, time, md.offsetY));
        break;
    }
  }

  if (deviceDirty) {
    useViewportStore.setState({
      deviceTransform: {
        position: nextPos,
        rotationDeg: nextRot,
        scale: nextScale,
      },
    });
  }

  if (camDirty) {
    cameraBridge.setPose(nextCamPos, nextCamTarget);
  }

  if (ltDirty) {
    lt.updateLighting(ltPatch);
  }

  if (bgDirty) {
    bg.updateBackground(bgPatch);
  }
}

export const useTimelineStore = create<TimelineState>((set, get) => ({
  duration: 5,
  fps: 30,
  currentTime: 0,
  isPlaying: false,
  loop: true,
  syncScreenVideo: true,
  tracks: {},
  selectedKeyframe: null,

  setPlaying: (isPlaying) => set({ isPlaying }),
  togglePlaying: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setCurrentTime: (time) => {
    const duration = get().duration;
    const clamped = Math.max(0, Math.min(time, duration));
    set({ currentTime: clamped });
  },
  setDuration: (duration) =>
    set((s) => ({
      duration: Math.max(1, Math.min(60, duration)),
      currentTime: Math.min(s.currentTime, Math.max(1, Math.min(60, duration))),
    })),
  setFps: (fps) => set({ fps }),
  setLoop: (loop) => set({ loop }),
  setSyncScreenVideo: (syncScreenVideo) => set({ syncScreenVideo }),
  selectKeyframe: (selectedKeyframe) => set({ selectedKeyframe }),

  addOrUpdateKeyframe: (trackId, rawTime, value, easing = 'easeInOut') =>
    set((state) => {
      const time = Number(
        Math.max(0, Math.min(rawTime, state.duration)).toFixed(3),
      );
      const existing = [...(state.tracks[trackId] ?? [])];
      const matchIdx = existing.findIndex((k) => Math.abs(k.time - time) < 0.02);

      let selectedId: string;
      if (matchIdx >= 0) {
        selectedId = existing[matchIdx].id;
        existing[matchIdx] = {
          ...existing[matchIdx],
          time,
          value,
          easing: easing ?? existing[matchIdx].easing,
        };
      } else {
        selectedId = makeKeyId();
        existing.push({ id: selectedId, time, value, easing });
      }

      existing.sort((a, b) => a.time - b.time);
      return {
        tracks: { ...state.tracks, [trackId]: existing },
        selectedKeyframe: { trackId, keyframeId: selectedId },
      };
    }),

  updateSelectedKeyframe: (partial) =>
    set((state) => {
      const sel = state.selectedKeyframe;
      if (!sel) return state;
      const list = [...(state.tracks[sel.trackId] ?? [])];
      const idx = list.findIndex((k) => k.id === sel.keyframeId);
      if (idx < 0) return state;

      const updated: Keyframe = {
        ...list[idx],
        ...partial,
        time:
          partial.time !== undefined
            ? Number(Math.max(0, Math.min(partial.time, state.duration)).toFixed(3))
            : list[idx].time,
      };
      list[idx] = updated;
      list.sort((a, b) => a.time - b.time);

      return {
        tracks: { ...state.tracks, [sel.trackId]: list },
      };
    }),

  deleteKeyframe: (trackId, keyframeId) =>
    set((state) => {
      const list = (state.tracks[trackId] ?? []).filter((k) => k.id !== keyframeId);
      const nextTracks = { ...state.tracks };
      if (list.length === 0) {
        delete nextTracks[trackId];
      } else {
        nextTracks[trackId] = list;
      }
      const clearSelection =
        state.selectedKeyframe?.trackId === trackId &&
        state.selectedKeyframe?.keyframeId === keyframeId;
      return {
        tracks: nextTracks,
        selectedKeyframe: clearSelection ? null : state.selectedKeyframe,
      };
    }),

  clearTrack: (trackId) =>
    set((state) => {
      const nextTracks = { ...state.tracks };
      delete nextTracks[trackId];
      return {
        tracks: nextTracks,
        selectedKeyframe:
          state.selectedKeyframe?.trackId === trackId ? null : state.selectedKeyframe,
      };
    }),

  clearAllKeyframes: () => set({ tracks: {}, selectedKeyframe: null }),

  keyframeCurrentDevicePose: () => {
    const { currentTime, addOrUpdateKeyframe } = get();
    const ids: AnimTrackId[] = [
      'device.posX',
      'device.posY',
      'device.posZ',
      'device.rotX',
      'device.rotY',
      'device.rotZ',
      'device.scale',
    ];
    for (const id of ids) {
      addOrUpdateKeyframe(id, currentTime, getCurrentTrackValue(id));
    }
  },

  keyframeCurrentCamera: () => {
    const { currentTime, addOrUpdateKeyframe } = get();
    const ids: AnimTrackId[] = [
      'camera.posX',
      'camera.posY',
      'camera.posZ',
      'camera.targetX',
      'camera.targetY',
      'camera.targetZ',
    ];
    for (const id of ids) {
      addOrUpdateKeyframe(id, currentTime, getCurrentTrackValue(id));
    }
  },

  keyframeCurrentLighting: () => {
    const { currentTime, addOrUpdateKeyframe } = get();
    const ids: AnimTrackId[] = [
      'lighting.keyIntensity',
      'lighting.keyAzimuthDeg',
      'lighting.rimIntensity',
      'lighting.exposure',
    ];
    for (const id of ids) {
      addOrUpdateKeyframe(id, currentTime, getCurrentTrackValue(id));
    }
  },

  keyframeCurrentBackground: () => {
    const { currentTime, addOrUpdateKeyframe } = get();
    const ids: AnimTrackId[] = [
      'background.angleDeg',
      'background.darken',
      'background.scale',
    ];
    for (const id of ids) {
      addOrUpdateKeyframe(id, currentTime, getCurrentTrackValue(id));
    }
  },

  applyMotionPreset: (preset) => {
    const duration = get().duration;
    const mid = Number((duration * 0.5).toFixed(2));
    const end = duration;
    const tracks: TrackMap = {};

    const push = (
      id: AnimTrackId,
      points: Array<[number, number, EasingType]>,
    ) => {
      tracks[id] = points.map(([time, value, easing]) => ({
        id: makeKeyId(),
        time,
        value,
        easing,
      }));
    };

    if (preset === 'hero-float') {
      push('device.posY', [
        [0, -0.06, 'linear'],
        [mid, 0.08, 'easeInOut'],
        [end, -0.06, 'easeInOut'],
      ]);
      push('device.rotY', [
        [0, -24, 'linear'],
        [mid, 18, 'easeInOut'],
        [end, -24, 'easeInOut'],
      ]);
      push('device.rotX', [
        [0, 6, 'linear'],
        [mid, -4, 'easeInOut'],
        [end, 6, 'easeInOut'],
      ]);
    } else if (preset === 'spin-360') {
      push('device.rotY', [
        [0, 0, 'linear'],
        [end, 360, 'easeInOut'],
      ]);
      push('device.posY', [
        [0, 0, 'linear'],
        [mid, 0.08, 'easeInOut'],
        [end, 0, 'easeInOut'],
      ]);
    } else if (preset === 'zoom-reveal') {
      push('camera.posX', [
        [0, -1.5, 'linear'],
        [end, 0.45, 'expoOut'],
      ]);
      push('camera.posY', [
        [0, 0.65, 'linear'],
        [end, 0.12, 'expoOut'],
      ]);
      push('camera.posZ', [
        [0, 4.1, 'linear'],
        [end, 2.55, 'expoOut'],
      ]);
      push('device.rotY', [
        [0, -35, 'linear'],
        [end, 8, 'expoOut'],
      ]);
      push('lighting.keyAzimuthDeg', [
        [0, -55, 'linear'],
        [end, 38, 'easeInOut'],
      ]);
    } else if (preset === 'dolly-sweep') {
      push('camera.posX', [
        [0, -1.9, 'linear'],
        [mid, 0, 'easeInOut'],
        [end, 1.9, 'easeInOut'],
      ]);
      push('camera.posY', [
        [0, 0.4, 'linear'],
        [mid, 0.15, 'easeInOut'],
        [end, 0.4, 'easeInOut'],
      ]);
      push('camera.posZ', [
        [0, 2.9, 'linear'],
        [mid, 3.25, 'easeInOut'],
        [end, 2.9, 'easeInOut'],
      ]);
      push('background.angleDeg', [
        [0, 90, 'linear'],
        [end, 210, 'easeInOut'],
      ]);
    }

    set({
      tracks,
      currentTime: 0,
      isPlaying: true,
      selectedKeyframe: null,
    });
    applyTimelineStateAtTime(0);
  },

  loadTracksSnapshot: ({ duration, fps, tracks }) =>
    set({
      duration,
      fps,
      tracks,
      currentTime: 0,
      isPlaying: false,
      selectedKeyframe: null,
    }),
}));
