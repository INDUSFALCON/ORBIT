import { useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { videoController } from '@/services/videoController';
import { useMediaStore } from '@/stores/useMediaStore';

/**
 * Loads and manages the active screenshot THREE.Texture or video THREE.VideoTexture.
 * Properly configures sRGB, max anisotropy, and disposes old GPU textures on change/unmount.
 */
export function useScreenTexture(): {
  texture: THREE.Texture | null;
  videoElement: HTMLVideoElement | null;
} {
  const { gl } = useThree();
  const kind = useMediaStore((s) => s.kind);
  const url = useMediaStore((s) => s.url);

  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (kind === 'none' || !url) {
      setTexture(null);
      setVideoElement(null);
      return;
    }

    if (kind === 'image') {
      let cancelled = false;
      let loadedTex: THREE.Texture | null = null;
      const loader = new THREE.TextureLoader();

      loader.load(
        url,
        (tex) => {
          if (cancelled) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.needsUpdate = true;
          loadedTex = tex;
          setVideoElement(null);
          setTexture(tex);
        },
        undefined,
        () => {
          if (!cancelled) {
            useMediaStore.getState().setMediaError('Failed to decode screenshot texture.');
          }
        },
      );

      return () => {
        cancelled = true;
        if (loadedTex) {
          loadedTex.dispose();
        }
      };
    }

    if (kind === 'video') {
      const video = document.createElement('video');
      video.src = url;
      video.crossOrigin = 'anonymous';
      video.playsInline = true;
      video.muted = true;
      video.loop = useMediaStore.getState().loop;
      video.preload = 'auto';

      const videoTex = new THREE.VideoTexture(video);
      videoTex.colorSpace = THREE.SRGBColorSpace;
      videoTex.minFilter = THREE.LinearFilter;
      videoTex.magFilter = THREE.LinearFilter;

      videoController.register(video, videoTex);

      const onLoadedMetadata = () => {
        const store = useMediaStore.getState();
        store.setVideoDuration(Number.isFinite(video.duration) ? video.duration : 0);
        if (video.videoWidth > 0 && video.videoHeight > 0) {
          store.setNaturalDimensions(video.videoWidth, video.videoHeight);
        }
        store.setMediaError(null);
        if (store.isPlaying) {
          void video.play().catch(() => {
            store.setVideoPlaying(false);
          });
        }
      };

      const onTimeUpdate = () => {
        useMediaStore.getState().setVideoTime(video.currentTime);
      };

      const onEnded = () => {
        if (!video.loop) {
          useMediaStore.getState().setVideoPlaying(false);
        }
      };

      const onError = () => {
        useMediaStore
          .getState()
          .setMediaError(
            'Video could not be decoded. Ensure it uses H.264/VP9 MP4 or a Chromium-compatible MOV stream.',
          );
        useMediaStore.getState().setVideoPlaying(false);
      };

      video.addEventListener('loadedmetadata', onLoadedMetadata);
      video.addEventListener('timeupdate', onTimeUpdate);
      video.addEventListener('ended', onEnded);
      video.addEventListener('error', onError);

      setVideoElement(video);
      setTexture(videoTex);

      return () => {
        videoController.unregister(video);
        video.removeEventListener('loadedmetadata', onLoadedMetadata);
        video.removeEventListener('timeupdate', onTimeUpdate);
        video.removeEventListener('ended', onEnded);
        video.removeEventListener('error', onError);
        video.pause();
        video.removeAttribute('src');
        video.load();
        videoTex.dispose();
      };
    }
  }, [gl, kind, url]);

  useFrame(() => {
    if (
      texture instanceof THREE.VideoTexture &&
      videoElement &&
      videoElement.readyState >= videoElement.HAVE_CURRENT_DATA &&
      !videoElement.paused
    ) {
      texture.needsUpdate = true;
    }
  });

  return { texture, videoElement };
}
