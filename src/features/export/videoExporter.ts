import { orbitClient } from '@/services/orbitApi';
import { videoController } from '@/services/videoController';
import { useBackgroundStore } from '@/stores/useBackgroundStore';
import { useLightingStore } from '@/stores/useLightingStore';
import { useMediaStore } from '@/stores/useMediaStore';
import {
  applyTimelineStateAtTime,
  useTimelineStore,
} from '@/stores/useTimelineStore';
import { useViewportStore } from '@/stores/useViewportStore';
import { cameraBridge } from '@/three/cameraBridge';
import { exportBridge } from '@/three/exportBridge';
import type { VideoExportFps } from '@/types/export';
import type { VideoExportResult } from '@/types/ipc';

export interface VideoExportProgress {
  frame: number;
  totalFrames: number;
  percent: number;
  etaSeconds: number;
}

export async function runDeterministicVideoExport(options: {
  outputPath: string;
  width: number;
  height: number;
  fps: VideoExportFps;
  duration: number;
  signal: AbortSignal;
  onProgress: (progress: VideoExportProgress) => void;
}): Promise<VideoExportResult> {
  const { outputPath, width, height, fps, duration, signal, onProgress } = options;
  const totalFrames = Math.max(1, Math.round(duration * fps));

  // Snapshot live interactive state so we restore the exact scene after export
  const prevTimelineTime = useTimelineStore.getState().currentTime;
  const prevTimelinePlaying = useTimelineStore.getState().isPlaying;
  const prevDeviceTransform = { ...useViewportStore.getState().deviceTransform };
  const prevCamPose = cameraBridge.getPose();
  const prevLighting = { ...useLightingStore.getState() };
  const prevBackground = { ...useBackgroundStore.getState() };
  const prevMedia = useMediaStore.getState();
  const prevMediaTime = prevMedia.currentTime;
  const prevMediaPlaying = prevMedia.isPlaying;

  useTimelineStore.getState().setPlaying(false);
  videoController.pause();

  await orbitClient.startVideoExport({
    outputPath,
    width,
    height,
    fps,
    totalFrames,
  });

  const startMs = performance.now();

  try {
    for (let i = 0; i < totalFrames; i++) {
      if (signal.aborted) {
        await orbitClient.cancelVideoExport();
        throw new Error('Video export cancelled.');
      }

      const t = i / fps;
      applyTimelineStateAtTime(t);

      const media = useMediaStore.getState();
      const syncVideo = useTimelineStore.getState().syncScreenVideo;
      if (syncVideo && media.kind === 'video' && media.duration > 0) {
        const videoT = media.loop
          ? t % media.duration
          : Math.min(t, media.duration);
        await videoController.seekAndWait(videoT);
      }

      const rgba = exportBridge.renderFrameRGBA({
        width,
        height,
        transparent: false,
      });

      await orbitClient.writeVideoFrame(rgba);

      const elapsedSec = (performance.now() - startMs) / 1000;
      const done = i + 1;
      const rate = done / Math.max(elapsedSec, 0.01);
      const etaSeconds = Math.max(0, (totalFrames - done) / rate);

      onProgress({
        frame: done,
        totalFrames,
        percent: Math.round((done / totalFrames) * 100),
        etaSeconds,
      });

      // Yield briefly so UI remains responsive for progress & cancel button
      await new Promise((r) => setTimeout(r, 0));
    }

    return await orbitClient.finishVideoExport();
  } catch (err) {
    await orbitClient.cancelVideoExport();
    throw err;
  } finally {
    useViewportStore.setState({ deviceTransform: prevDeviceTransform });
    cameraBridge.setPose(prevCamPose.position, prevCamPose.target);
    useLightingStore.getState().updateLighting(prevLighting);
    useBackgroundStore.getState().updateBackground(prevBackground);
    useTimelineStore.getState().setCurrentTime(prevTimelineTime);
    useTimelineStore.getState().setPlaying(prevTimelinePlaying);

    if (prevMedia.kind === 'video') {
      videoController.seek(prevMediaTime);
      if (prevMediaPlaying) void videoController.play();
    }
  }
}
