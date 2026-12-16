import type * as THREE from 'three';
import { useMediaStore } from '@/stores/useMediaStore';

class ScreenVideoController {
  private video: HTMLVideoElement | null = null;
  private texture: THREE.VideoTexture | null = null;

  register(video: HTMLVideoElement, texture: THREE.VideoTexture): void {
    this.video = video;
    this.texture = texture;
  }

  unregister(video: HTMLVideoElement): void {
    if (this.video === video) {
      this.video = null;
      this.texture = null;
    }
  }

  getVideo(): HTMLVideoElement | null {
    return this.video;
  }

  async play(): Promise<void> {
    if (!this.video) return;
    try {
      await this.video.play();
      useMediaStore.getState().setVideoPlaying(true);
    } catch (err) {
      useMediaStore
        .getState()
        .setMediaError(
          err instanceof Error ? err.message : 'Unable to start video playback.',
        );
    }
  }

  pause(): void {
    if (!this.video) return;
    this.video.pause();
    useMediaStore.getState().setVideoPlaying(false);
  }

  seek(timeSeconds: number): void {
    if (!this.video) return;
    const duration = Number.isFinite(this.video.duration) ? this.video.duration : 0;
    const clamped = Math.max(0, Math.min(timeSeconds, duration));
    this.video.currentTime = clamped;
    useMediaStore.getState().setVideoTime(clamped);
    if (this.texture) {
      this.texture.needsUpdate = true;
    }
  }

  /**
   * Deterministically seeks the video element to a specific timestamp and resolves
   * once the decoded video frame is ready for WebGL texture upload.
   */
  seekAndWait(timeSeconds: number): Promise<void> {
    return new Promise((resolve) => {
      const video = this.video;
      if (!video) {
        resolve();
        return;
      }

      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      const clamped = Math.max(0, Math.min(timeSeconds, duration));

      if (Math.abs(video.currentTime - clamped) < 0.002 && video.readyState >= 2) {
        if (this.texture) this.texture.needsUpdate = true;
        resolve();
        return;
      }

      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        video.removeEventListener('seeked', onSeeked);
        if (this.texture) this.texture.needsUpdate = true;
        resolve();
      };

      const onSeeked = () => {
        if ('requestVideoFrameCallback' in video) {
          (
            video as HTMLVideoElement & {
              requestVideoFrameCallback: (cb: () => void) => number;
            }
          ).requestVideoFrameCallback(() => finish());
        } else {
          requestAnimationFrame(() => finish());
        }
      };

      video.addEventListener('seeked', onSeeked, { once: true });
      video.currentTime = clamped;

      // Safety timeout so export never hangs on malformed streams
      setTimeout(finish, 400);
    });
  }

  setLoop(loop: boolean): void {
    if (this.video) {
      this.video.loop = loop;
    }
    useMediaStore.getState().setVideoLoop(loop);
  }
}

export const videoController = new ScreenVideoController();
