import React, { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { videoController } from '@/services/videoController';
import { useMediaStore } from '@/stores/useMediaStore';
import {
  applyTimelineStateAtTime,
  useTimelineStore,
} from '@/stores/useTimelineStore';

/**
 * Runs inside R3F <Canvas> to advance timeline playback deterministically,
 * evaluate animated scene tracks, and keep screen video synced to the playhead.
 */
export const TimelineSceneSync: React.FC = () => {
  const playheadRef = useRef(0);
  const lastUiPushRef = useRef(0);

  useEffect(() => {
    playheadRef.current = useTimelineStore.getState().currentTime;

    const unsub = useTimelineStore.subscribe((state, prev) => {
      if (!state.isPlaying && state.currentTime !== prev.currentTime) {
        playheadRef.current = state.currentTime;
        applyTimelineStateAtTime(state.currentTime);

        if (state.syncScreenVideo && useMediaStore.getState().kind === 'video') {
          const vidDur = useMediaStore.getState().duration;
          if (vidDur > 0) {
            const videoTime = useMediaStore.getState().loop
              ? state.currentTime % vidDur
              : Math.min(state.currentTime, vidDur);
            videoController.seek(videoTime);
          }
        }
      }

      if (state.isPlaying !== prev.isPlaying) {
        playheadRef.current = state.currentTime;
        if (state.syncScreenVideo && useMediaStore.getState().kind === 'video') {
          if (state.isPlaying) {
            const vidDur = useMediaStore.getState().duration;
            if (vidDur > 0) {
              const videoTime = useMediaStore.getState().loop
                ? state.currentTime % vidDur
                : Math.min(state.currentTime, vidDur);
              videoController.seek(videoTime);
            }
            void videoController.play();
          } else {
            videoController.pause();
          }
        }
      }
    });

    return unsub;
  }, []);

  useFrame((clockState, delta) => {
    const timeline = useTimelineStore.getState();
    if (!timeline.isPlaying) return;

    let nextTime = playheadRef.current + Math.min(delta, 0.05);
    if (nextTime >= timeline.duration) {
      if (timeline.loop) {
        nextTime = nextTime % timeline.duration;
        if (
          timeline.syncScreenVideo &&
          useMediaStore.getState().kind === 'video'
        ) {
          videoController.seek(nextTime);
        }
      } else {
        nextTime = timeline.duration;
        playheadRef.current = nextTime;
        useTimelineStore.setState({ currentTime: nextTime, isPlaying: false });
        applyTimelineStateAtTime(nextTime);
        return;
      }
    }

    playheadRef.current = nextTime;
    applyTimelineStateAtTime(nextTime);

    const elapsed = clockState.clock.elapsedTime;
    if (elapsed - lastUiPushRef.current >= 0.03) {
      lastUiPushRef.current = elapsed;
      useTimelineStore.setState({ currentTime: nextTime });
    }
  });

  return null;
};
