import { useEffect, useState } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useMediaStore } from '@/stores/useMediaStore';

/**
 * Loads and manages the active screenshot THREE.Texture (and later VideoTexture in M5).
 * Properly configures sRGB, max anisotropy, and disposes old textures on change/unmount.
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

      loader.load(url, (tex) => {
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
      });

      return () => {
        cancelled = true;
        if (loadedTex) {
          loadedTex.dispose();
        }
      };
    }

    // Video texture handling (wired for Milestone 5)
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

      const onLoadedMetadata = () => {
        useMediaStore.getState().setVideoDuration(video.duration || 0);
        if (useMediaStore.getState().isPlaying) {
          void video.play().catch(() => {});
        }
      };

      video.addEventListener('loadedmetadata', onLoadedMetadata);
      setVideoElement(video);
      setTexture(videoTex);

      return () => {
        video.removeEventListener('loadedmetadata', onLoadedMetadata);
        video.pause();
        video.removeAttribute('src');
        video.load();
        videoTex.dispose();
      };
    }
  }, [gl, kind, url]);

  return { texture, videoElement };
}
