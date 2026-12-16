import React, { useState } from 'react';
import {
  Film,
  ImagePlus,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { SliderControl } from '@/components/controls/SliderControl';
import { orbitClient } from '@/services/orbitApi';
import { videoController } from '@/services/videoController';
import { useMediaStore } from '@/stores/useMediaStore';
import { createSampleScreenDataUrl } from '@/three/screenTextureUtils';
import type { MediaFitMode } from '@/types/media';

const FIT_MODES: { id: MediaFitMode; label: string }[] = [
  { id: 'cover', label: 'Cover' },
  { id: 'contain', label: 'Contain' },
  { id: 'stretch', label: 'Stretch' },
];

function readImageDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error('Could not decode image dimensions.'));
    img.src = url;
  });
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00.0';
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${String(mins).padStart(2, '0')}:${rem.toFixed(1).padStart(4, '0')}`;
}

export const MediaPanel: React.FC = () => {
  const kind = useMediaStore((s) => s.kind);
  const fileName = useMediaStore((s) => s.fileName);
  const naturalWidth = useMediaStore((s) => s.naturalWidth);
  const naturalHeight = useMediaStore((s) => s.naturalHeight);
  const fitMode = useMediaStore((s) => s.fitMode);
  const scale = useMediaStore((s) => s.scale);
  const offsetX = useMediaStore((s) => s.offsetX);
  const offsetY = useMediaStore((s) => s.offsetY);
  const backgroundColor = useMediaStore((s) => s.backgroundColor);
  const isPlaying = useMediaStore((s) => s.isPlaying);
  const currentTime = useMediaStore((s) => s.currentTime);
  const duration = useMediaStore((s) => s.duration);
  const loop = useMediaStore((s) => s.loop);
  const mediaError = useMediaStore((s) => s.mediaError);

  const setImageMedia = useMediaStore((s) => s.setImageMedia);
  const setVideoMedia = useMediaStore((s) => s.setVideoMedia);
  const clearMedia = useMediaStore((s) => s.clearMedia);
  const setFitMode = useMediaStore((s) => s.setFitMode);
  const setScale = useMediaStore((s) => s.setScale);
  const setOffsetX = useMediaStore((s) => s.setOffsetX);
  const setOffsetY = useMediaStore((s) => s.setOffsetY);
  const setBackgroundColor = useMediaStore((s) => s.setBackgroundColor);
  const resetFraming = useMediaStore((s) => s.resetFraming);
  const setMediaError = useMediaStore((s) => s.setMediaError);

  const [isImporting, setIsImporting] = useState(false);

  const handleImportImage = async () => {
    setMediaError(null);
    setIsImporting(true);
    try {
      const selected = await orbitClient.openMediaDialog('image');
      if (!selected) return;
      const dims = await readImageDimensions(selected.mediaUrl);
      setImageMedia({
        url: selected.mediaUrl,
        filePath: selected.filePath,
        fileName: selected.fileName,
        naturalWidth: dims.width,
        naturalHeight: dims.height,
      });
    } catch (err) {
      setMediaError(err instanceof Error ? err.message : 'Failed to import screenshot.');
    } finally {
      setIsImporting(false);
    }
  };

  const handleImportVideo = async () => {
    setMediaError(null);
    setIsImporting(true);
    try {
      const selected = await orbitClient.openMediaDialog('video');
      if (!selected) return;
      setVideoMedia({
        url: selected.mediaUrl,
        filePath: selected.filePath,
        fileName: selected.fileName,
        naturalWidth: 1080,
        naturalHeight: 1920,
        duration: 0,
      });
    } catch (err) {
      setMediaError(err instanceof Error ? err.message : 'Failed to import video.');
    } finally {
      setIsImporting(false);
    }
  };

  const handleLoadSample = () => {
    setMediaError(null);
    const sampleUrl = createSampleScreenDataUrl();
    if (!sampleUrl) return;
    setImageMedia({
      url: sampleUrl,
      filePath: null,
      fileName: 'ORBIT Sample UI.png',
      naturalWidth: 900,
      naturalHeight: 1950,
    });
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Import Card */}
      <div className="rounded-md border border-orbit-border-subtle bg-orbit-surface/70 p-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-orbit-text">
            Screen Content
          </span>
          {kind !== 'none' && (
            <button
              type="button"
              onClick={clearMedia}
              title="Clear screen media"
              className="rounded p-1 text-orbit-dim transition-colors hover:bg-orbit-elevated hover:text-red-300"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>

        <p className="mt-1 truncate text-[11px] text-orbit-muted">
          {kind === 'none'
            ? 'No media loaded'
            : `${fileName ?? 'Media'} (${naturalWidth}×${naturalHeight})`}
        </p>

        <div className="mt-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => void handleImportImage()}
            disabled={isImporting}
            className="flex w-full items-center justify-center gap-1.5 rounded-md bg-orbit-accent px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-orbit-accent-hover disabled:opacity-50"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            <span>
              {kind === 'image' ? 'Replace Screenshot' : 'Import Screenshot'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleImportVideo()}
            disabled={isImporting}
            className="flex w-full items-center justify-center gap-1.5 rounded-md border border-orbit-border bg-orbit-elevated px-2.5 py-1.5 text-xs font-medium text-orbit-text transition-colors hover:border-orbit-accent/60 disabled:opacity-50"
          >
            <Film className="h-3.5 w-3.5 text-orbit-accent" />
            <span>{kind === 'video' ? 'Replace Video' : 'Import Video (MP4/MOV)'}</span>
          </button>

          <button
            type="button"
            onClick={handleLoadSample}
            className="flex w-full items-center justify-center gap-1.5 rounded-md border border-orbit-border bg-orbit-panel px-2.5 py-1.5 text-xs text-orbit-muted transition-colors hover:text-orbit-text"
          >
            <Sparkles className="h-3 w-3" />
            <span>Load Sample UI</span>
          </button>
        </div>

        <p className="mt-2 text-[10px] text-orbit-dim">
          Images: PNG, JPG, JPEG, WebP · Videos: MP4, MOV
        </p>

        {mediaError && (
          <p className="mt-2 rounded bg-red-500/10 p-2 text-[11px] text-red-300">
            {mediaError}
          </p>
        )}
      </div>

      {/* Video Playback Controls (active when video is loaded) */}
      {kind === 'video' && (
        <div className="rounded-md border border-orbit-border-subtle bg-orbit-surface/70 p-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-orbit-text">
              Video Playback
            </span>
            <span className="font-mono text-[10px] text-orbit-muted">
              {formatSeconds(currentTime)} / {formatSeconds(duration)}
            </span>
          </div>

          <div className="mt-2.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => videoController.seek(0)}
              title="Jump to start"
              className="flex h-7 w-7 items-center justify-center rounded border border-orbit-border bg-orbit-panel text-orbit-muted hover:text-orbit-text"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() =>
                isPlaying ? videoController.pause() : void videoController.play()
              }
              className="flex h-7 flex-1 items-center justify-center gap-1.5 rounded bg-orbit-accent-soft text-xs font-medium text-orbit-accent ring-1 ring-orbit-accent/30 hover:bg-orbit-accent/25"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => videoController.setLoop(!loop)}
              title={loop ? 'Loop enabled' : 'Loop disabled'}
              className={`flex h-7 w-7 items-center justify-center rounded border transition-colors ${
                loop
                  ? 'border-orbit-accent/40 bg-orbit-accent-soft text-orbit-accent'
                  : 'border-orbit-border bg-orbit-panel text-orbit-dim hover:text-orbit-text'
              }`}
            >
              <Repeat className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-2.5">
            <input
              type="range"
              min={0}
              max={Math.max(duration, 0.01)}
              step={0.01}
              value={Math.min(currentTime, Math.max(duration, 0.01))}
              onChange={(e) => videoController.seek(parseFloat(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-orbit-elevated accent-orbit-accent"
            />
          </div>
        </div>
      )}

      {/* Screen Framing & Crop Controls */}
      <div className="rounded-md border border-orbit-border-subtle bg-orbit-surface/70 p-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-orbit-text">
            Screen Fit &amp; Framing
          </span>
          <button
            type="button"
            onClick={resetFraming}
            className="flex items-center gap-1 rounded bg-orbit-elevated px-1.5 py-0.5 text-[10px] text-orbit-muted hover:text-orbit-text"
            title="Reset framing"
          >
            <RotateCcw className="h-2.5 w-2.5" />
            Reset
          </button>
        </div>

        {/* Fit Mode Segmented Control */}
        <div className="mt-2.5 grid grid-cols-3 gap-1 rounded-md bg-orbit-panel p-1">
          {FIT_MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setFitMode(mode.id)}
              className={`rounded py-1 text-[11px] font-medium transition-colors ${
                fitMode === mode.id
                  ? 'bg-orbit-accent-soft text-orbit-accent'
                  : 'text-orbit-muted hover:text-orbit-text'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-col gap-2.5">
          <SliderControl
            label="Zoom / Crop"
            value={scale}
            min={0.5}
            max={2.5}
            step={0.01}
            unit="×"
            defaultValue={1}
            onChange={setScale}
          />
          <SliderControl
            label="Offset X"
            value={offsetX}
            min={-1}
            max={1}
            step={0.01}
            defaultValue={0}
            onChange={setOffsetX}
          />
          <SliderControl
            label="Offset Y"
            value={offsetY}
            min={-1}
            max={1}
            step={0.01}
            defaultValue={0}
            onChange={setOffsetY}
          />
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-orbit-border-subtle pt-2.5">
          <span className="text-[11px] text-orbit-muted">
            Screen Underlay (Alpha)
          </span>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="color"
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
              className="h-5 w-7 cursor-pointer rounded border border-orbit-border bg-transparent p-0"
            />
            <span className="font-mono text-[10px] text-orbit-text">
              {backgroundColor.toUpperCase()}
            </span>
          </label>
        </div>
      </div>
    </div>
  );
};
