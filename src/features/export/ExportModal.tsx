import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Film,
  Image,
  X,
} from 'lucide-react';
import { orbitClient } from '@/services/orbitApi';
import { useAppStore } from '@/stores/useAppStore';
import { useTimelineStore } from '@/stores/useTimelineStore';
import { exportBridge } from '@/three/exportBridge';
import type {
  ExportAspectRatio,
  ExportResolution,
  ImageExportFormat,
  VideoExportFps,
} from '@/types/export';
import type { FfmpegStatus } from '@/types/ipc';
import { computeExportDimensions } from '@/utils/exportDimensions';
import {
  runDeterministicVideoExport,
  type VideoExportProgress,
} from './videoExporter';

const RESOLUTIONS: { id: ExportResolution; label: string }[] = [
  { id: '1080p', label: '1080p' },
  { id: '2k', label: '2K' },
  { id: '4k', label: '4K' },
];

const ASPECT_RATIOS: ExportAspectRatio[] = ['16:9', '9:16', '1:1', '4:5'];
const FPS_OPTIONS: VideoExportFps[] = [24, 30, 60];

const IMAGE_FORMATS: { id: ImageExportFormat; label: string; hint: string }[] = [
  { id: 'png', label: 'PNG', hint: 'Lossless with backdrop' },
  { id: 'transparent-png', label: 'Transparent PNG', hint: 'Alpha cutout' },
  { id: 'jpg', label: 'JPG', hint: 'Compact 95% quality' },
];

export const ExportModal: React.FC = () => {
  const isOpen = useAppStore((s) => s.isExportModalOpen);
  const setOpen = useAppStore((s) => s.setExportModalOpen);
  const projectName = useAppStore((s) => s.projectName);
  const duration = useTimelineStore((s) => s.duration);
  const timelineFps = useTimelineStore((s) => s.fps);

  const [mode, setMode] = useState<'image' | 'video'>('image');
  const [resolution, setResolution] = useState<ExportResolution>('1080p');
  const [aspectRatio, setAspectRatio] = useState<ExportAspectRatio>('16:9');
  const [imageFormat, setImageFormat] = useState<ImageExportFormat>('png');
  const [videoFps, setVideoFps] = useState<VideoExportFps>(timelineFps);

  const [ffmpegStatus, setFfmpegStatus] = useState<FfmpegStatus | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [videoProgress, setVideoProgress] = useState<VideoExportProgress | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setVideoFps(timelineFps);
    void orbitClient.checkFfmpeg().then(setFfmpegStatus);
  }, [isOpen, timelineFps]);

  if (!isOpen) return null;

  const dims = computeExportDimensions(resolution, aspectRatio);
  const totalFrames = Math.max(1, Math.round(duration * videoFps));

  const handleExportImage = async () => {
    setIsExporting(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const bytes = await exportBridge.encodeImageBytes({
        width: dims.width,
        height: dims.height,
        format: imageFormat,
      });

      const ext = imageFormat === 'jpg' ? 'jpg' : 'png';
      const safeName = projectName.toLowerCase().replace(/[^a-z0-9_-]+/g, '-');
      const savedPath = await orbitClient.saveImage({
        defaultFileName: `${safeName}-${dims.width}x${dims.height}.${ext}`,
        format: ext,
        bytes,
      });

      if (savedPath) {
        setStatusMessage(
          `Exported ${dims.width}×${dims.height} ${ext.toUpperCase()} to ${savedPath}`,
        );
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Image export failed.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportVideo = async () => {
    setStatusMessage(null);
    setErrorMessage(null);
    setVideoProgress(null);

    const safeName = projectName.toLowerCase().replace(/[^a-z0-9_-]+/g, '-');
    const outputPath = await orbitClient.selectVideoPath(
      `${safeName}-${dims.width}x${dims.height}-${videoFps}fps.mp4`,
    );
    if (!outputPath) return;

    const controller = new AbortController();
    abortRef.current = controller;
    setIsExporting(true);

    try {
      const result = await runDeterministicVideoExport({
        outputPath,
        width: dims.width,
        height: dims.height,
        fps: videoFps,
        duration,
        signal: controller.signal,
        onProgress: setVideoProgress,
      });
      const mb = (result.sizeBytes / (1024 * 1024)).toFixed(2);
      setStatusMessage(
        `Exported ${dims.width}×${dims.height} @ ${videoFps} FPS (${mb} MB) to ${result.outputPath}`,
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Video export failed.');
    } finally {
      abortRef.current = null;
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-orbit-border bg-orbit-surface shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-orbit-border px-4 py-3">
          <div className="flex items-center gap-2">
            <Download className="h-4 w-4 text-orbit-accent" />
            <h2 className="text-sm font-semibold text-orbit-text">
              Export Render
            </h2>
          </div>
          <button
            type="button"
            disabled={isExporting}
            onClick={() => setOpen(false)}
            aria-label="Close export modal"
            className="rounded p-1 text-orbit-muted hover:bg-orbit-elevated hover:text-orbit-text disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-1 border-b border-orbit-border-subtle p-2">
          <button
            type="button"
            disabled={isExporting}
            onClick={() => {
              setMode('image');
              setStatusMessage(null);
              setErrorMessage(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors ${
              mode === 'image'
                ? 'bg-orbit-accent-soft text-orbit-accent ring-1 ring-orbit-accent/30'
                : 'text-orbit-muted hover:bg-orbit-elevated hover:text-orbit-text'
            }`}
          >
            <Image className="h-3.5 w-3.5" />
            <span>Image Still</span>
          </button>
          <button
            type="button"
            disabled={isExporting}
            onClick={() => {
              setMode('video');
              setStatusMessage(null);
              setErrorMessage(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors ${
              mode === 'video'
                ? 'bg-orbit-accent-soft text-orbit-accent ring-1 ring-orbit-accent/30'
                : 'text-orbit-muted hover:bg-orbit-elevated hover:text-orbit-text'
            }`}
          >
            <Film className="h-3.5 w-3.5" />
            <span>Video (MP4)</span>
          </button>
        </div>

        <div className="flex flex-col gap-4 p-4">
          {/* Resolution */}
          <div>
            <span className="text-[11px] font-medium text-orbit-muted">
              Resolution
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5">
              {RESOLUTIONS.map((res) => (
                <button
                  key={res.id}
                  type="button"
                  disabled={isExporting}
                  onClick={() => setResolution(res.id)}
                  className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                    resolution === res.id
                      ? 'bg-orbit-accent-soft text-orbit-accent ring-1 ring-orbit-accent/40'
                      : 'bg-orbit-panel text-orbit-muted hover:text-orbit-text'
                  }`}
                >
                  {res.label}
                </button>
              ))}
            </div>
          </div>

          {/* Aspect Ratio */}
          <div>
            <span className="text-[11px] font-medium text-orbit-muted">
              Aspect Ratio
            </span>
            <div className="mt-1.5 grid grid-cols-4 gap-1.5">
              {ASPECT_RATIOS.map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  disabled={isExporting}
                  onClick={() => setAspectRatio(ratio)}
                  className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                    aspectRatio === ratio
                      ? 'bg-orbit-accent-soft text-orbit-accent ring-1 ring-orbit-accent/40'
                      : 'bg-orbit-panel text-orbit-muted hover:text-orbit-text'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>

          {mode === 'image' ? (
            <div>
              <span className="text-[11px] font-medium text-orbit-muted">
                Format
              </span>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                {IMAGE_FORMATS.map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    disabled={isExporting}
                    onClick={() => setImageFormat(fmt.id)}
                    className={`rounded-md border p-2 text-left transition-colors ${
                      imageFormat === fmt.id
                        ? 'border-orbit-accent/50 bg-orbit-accent-soft text-orbit-accent'
                        : 'border-orbit-border-subtle bg-orbit-panel text-orbit-muted hover:text-orbit-text'
                    }`}
                  >
                    <div className="text-[11px] font-semibold">{fmt.label}</div>
                    <div className="mt-0.5 text-[10px] opacity-80">{fmt.hint}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div>
                <span className="text-[11px] font-medium text-orbit-muted">
                  Frame Rate (FPS)
                </span>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {FPS_OPTIONS.map((fpsOpt) => (
                    <button
                      key={fpsOpt}
                      type="button"
                      disabled={isExporting}
                      onClick={() => setVideoFps(fpsOpt)}
                      className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                        videoFps === fpsOpt
                          ? 'bg-orbit-accent-soft text-orbit-accent ring-1 ring-orbit-accent/40'
                          : 'bg-orbit-panel text-orbit-muted hover:text-orbit-text'
                      }`}
                    >
                      {fpsOpt} FPS
                    </button>
                  ))}
                </div>
              </div>

              {ffmpegStatus && !ffmpegStatus.available && (
                <div className="flex items-start gap-2 rounded-md bg-amber-500/10 p-2.5 text-[11px] text-amber-300">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    FFmpeg binary not detected. Video encoding requires bundled or system FFmpeg.
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Output Summary */}
          <div className="flex items-center justify-between rounded-md border border-orbit-border-subtle bg-orbit-panel px-3 py-2 text-xs">
            <span className="text-orbit-muted">
              {mode === 'image'
                ? 'Dedicated Render Output'
                : `${duration.toFixed(1)}s · ${totalFrames} frames`}
            </span>
            <span className="font-mono font-semibold text-orbit-text">
              {dims.width} × {dims.height} px
            </span>
          </div>

          {mode === 'video' && isExporting && videoProgress && (
            <div className="flex flex-col gap-1.5 rounded-md border border-orbit-border-subtle bg-orbit-panel p-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-orbit-text">
                  Frame {videoProgress.frame} / {videoProgress.totalFrames} ({videoProgress.percent}%)
                </span>
                <span className="font-mono text-orbit-muted">
                  ETA {videoProgress.etaSeconds.toFixed(0)}s
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-orbit-elevated">
                <div
                  className="h-full bg-orbit-accent transition-all"
                  style={{ width: `${videoProgress.percent}%` }}
                />
              </div>
            </div>
          )}

          {statusMessage && (
            <div className="flex items-start gap-2 rounded-md bg-emerald-500/10 p-2.5 text-[11px] text-emerald-300">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span className="break-all">{statusMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="rounded-md bg-red-500/10 p-2.5 text-[11px] text-red-300">
              {errorMessage}
            </div>
          )}

          {mode === 'image' ? (
            <button
              type="button"
              onClick={() => void handleExportImage()}
              disabled={isExporting}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-orbit-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-orbit-accent-hover disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>
                {isExporting
                  ? `Rendering ${dims.width}×${dims.height}...`
                  : `Render & Save ${imageFormat === 'jpg' ? 'JPG' : 'PNG'}`}
              </span>
            </button>
          ) : isExporting ? (
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-red-500/40 bg-red-500/15 px-4 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/25"
            >
              Cancel Video Export
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleExportVideo()}
              disabled={ffmpegStatus !== null && !ffmpegStatus.available}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-orbit-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-orbit-accent-hover disabled:opacity-50"
            >
              <Film className="h-3.5 w-3.5" />
              <span>Render &amp; Encode MP4</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
