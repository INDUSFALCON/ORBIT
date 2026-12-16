import React from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Diamond,
  Pause,
  Play,
  Repeat,
  SkipBack,
  SkipForward,
  Trash2,
  Video,
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import {
  useTimelineStore,
  type FpsOption,
} from '@/stores/useTimelineStore';
import {
  TRACK_DEFINITIONS,
  type AnimTrackId,
  type EasingType,
} from '@/types/animation';

const EASING_OPTIONS: { id: EasingType; label: string }[] = [
  { id: 'linear', label: 'Linear' },
  { id: 'easeIn', label: 'Ease In' },
  { id: 'easeOut', label: 'Ease Out' },
  { id: 'easeInOut', label: 'Ease In/Out' },
  { id: 'expoOut', label: 'Expo Out' },
  { id: 'backOut', label: 'Back Out' },
];

const DURATION_OPTIONS = [3, 5, 8, 12];
const FPS_OPTIONS: FpsOption[] = [24, 30, 60];

export const TimelinePanel: React.FC = () => {
  const isExpanded = useAppStore((s) => s.isTimelineExpanded);
  const toggleExpanded = useAppStore((s) => s.toggleTimelineExpanded);

  const duration = useTimelineStore((s) => s.duration);
  const fps = useTimelineStore((s) => s.fps);
  const currentTime = useTimelineStore((s) => s.currentTime);
  const isPlaying = useTimelineStore((s) => s.isPlaying);
  const loop = useTimelineStore((s) => s.loop);
  const syncScreenVideo = useTimelineStore((s) => s.syncScreenVideo);
  const tracks = useTimelineStore((s) => s.tracks);
  const selectedKeyframe = useTimelineStore((s) => s.selectedKeyframe);

  const togglePlaying = useTimelineStore((s) => s.togglePlaying);
  const setPlaying = useTimelineStore((s) => s.setPlaying);
  const setCurrentTime = useTimelineStore((s) => s.setCurrentTime);
  const setDuration = useTimelineStore((s) => s.setDuration);
  const setFps = useTimelineStore((s) => s.setFps);
  const setLoop = useTimelineStore((s) => s.setLoop);
  const setSyncScreenVideo = useTimelineStore((s) => s.setSyncScreenVideo);
  const selectKeyframe = useTimelineStore((s) => s.selectKeyframe);
  const updateSelectedKeyframe = useTimelineStore((s) => s.updateSelectedKeyframe);
  const deleteKeyframe = useTimelineStore((s) => s.deleteKeyframe);
  const clearTrack = useTimelineStore((s) => s.clearTrack);
  const keyframeCurrentDevicePose = useTimelineStore(
    (s) => s.keyframeCurrentDevicePose,
  );
  const keyframeCurrentCamera = useTimelineStore((s) => s.keyframeCurrentCamera);
  const keyframeCurrentLighting = useTimelineStore(
    (s) => s.keyframeCurrentLighting,
  );
  const keyframeCurrentBackground = useTimelineStore(
    (s) => s.keyframeCurrentBackground,
  );

  const activeTrackIds = Object.keys(tracks) as AnimTrackId[];
  const selectedKfObj = selectedKeyframe
    ? (tracks[selectedKeyframe.trackId] ?? []).find(
        (k) => k.id === selectedKeyframe.keyframeId,
      )
    : undefined;

  const stepFrame = (direction: -1 | 1) => {
    setPlaying(false);
    setCurrentTime(currentTime + direction * (1 / fps));
  };

  return (
    <section
      aria-label="Animation Timeline"
      className={`flex shrink-0 flex-col border-t border-orbit-border bg-orbit-surface transition-all ${
        isExpanded ? 'h-56' : 'h-9'
      }`}
    >
      {/* Timeline Header & Transport Bar */}
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-orbit-border-subtle px-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleExpanded}
            className="flex items-center gap-1.5 text-xs font-semibold text-orbit-text hover:text-orbit-accent"
          >
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5" />
            )}
            <span>Timeline</span>
          </button>

          <span className="h-3.5 w-px bg-orbit-border" />

          {/* Quick Keyframe Capture Buttons */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={keyframeCurrentDevicePose}
              title="Keyframe current device position, rotation & scale"
              className="flex items-center gap-1 rounded border border-orbit-border bg-orbit-panel px-2 py-0.5 text-[10px] font-medium text-orbit-muted hover:border-orbit-accent/50 hover:text-orbit-text"
            >
              <Diamond className="h-2.5 w-2.5 text-orbit-accent" />
              <span>+ Pose</span>
            </button>
            <button
              type="button"
              onClick={keyframeCurrentCamera}
              title="Keyframe current camera position & target"
              className="flex items-center gap-1 rounded border border-orbit-border bg-orbit-panel px-2 py-0.5 text-[10px] font-medium text-orbit-muted hover:border-orbit-accent/50 hover:text-orbit-text"
            >
              <Diamond className="h-2.5 w-2.5 text-sky-400" />
              <span>+ Cam</span>
            </button>
            <button
              type="button"
              onClick={keyframeCurrentLighting}
              title="Keyframe current lighting intensities & angle"
              className="flex items-center gap-1 rounded border border-orbit-border bg-orbit-panel px-2 py-0.5 text-[10px] font-medium text-orbit-muted hover:border-orbit-accent/50 hover:text-orbit-text"
            >
              <Diamond className="h-2.5 w-2.5 text-amber-400" />
              <span>+ Light</span>
            </button>
            <button
              type="button"
              onClick={keyframeCurrentBackground}
              title="Keyframe current background angle, scale & darken"
              className="flex items-center gap-1 rounded border border-orbit-border bg-orbit-panel px-2 py-0.5 text-[10px] font-medium text-orbit-muted hover:border-orbit-accent/50 hover:text-orbit-text"
            >
              <Diamond className="h-2.5 w-2.5 text-emerald-400" />
              <span>+ BG</span>
            </button>
          </div>
        </div>

        {/* Center Transport */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setCurrentTime(0);
            }}
            title="Jump to start"
            className="flex h-6 w-6 items-center justify-center rounded text-orbit-muted hover:bg-orbit-elevated hover:text-orbit-text"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => stepFrame(-1)}
            title="Previous frame"
            className="flex h-6 w-6 items-center justify-center rounded text-orbit-muted hover:bg-orbit-elevated hover:text-orbit-text"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={togglePlaying}
            title={isPlaying ? 'Pause' : 'Play'}
            className="flex h-6 w-7 items-center justify-center rounded bg-orbit-accent text-white hover:bg-orbit-accent-hover"
          >
            {isPlaying ? (
              <Pause className="h-3 w-3" />
            ) : (
              <Play className="h-3 w-3" />
            )}
          </button>
          <button
            type="button"
            onClick={() => stepFrame(1)}
            title="Next frame"
            className="flex h-6 w-6 items-center justify-center rounded text-orbit-muted hover:bg-orbit-elevated hover:text-orbit-text"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setCurrentTime(duration);
            }}
            title="Jump to end"
            className="flex h-6 w-6 items-center justify-center rounded text-orbit-muted hover:bg-orbit-elevated hover:text-orbit-text"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>

          <span className="ml-2 font-mono text-[11px] text-orbit-text">
            {currentTime.toFixed(2)}s / {duration.toFixed(1)}s
          </span>
        </div>

        {/* Right Controls: Loop, Video Sync, Duration, FPS */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLoop(!loop)}
            title={loop ? 'Loop enabled' : 'Loop disabled'}
            className={`flex h-6 items-center gap-1 rounded px-1.5 text-[10px] ${
              loop
                ? 'bg-orbit-accent-soft text-orbit-accent'
                : 'text-orbit-dim hover:text-orbit-text'
            }`}
          >
            <Repeat className="h-3 w-3" />
            <span>Loop</span>
          </button>

          <button
            type="button"
            onClick={() => setSyncScreenVideo(!syncScreenVideo)}
            title="Synchronize imported screen video with timeline"
            className={`flex h-6 items-center gap-1 rounded px-1.5 text-[10px] ${
              syncScreenVideo
                ? 'bg-orbit-accent-soft text-orbit-accent'
                : 'text-orbit-dim hover:text-orbit-text'
            }`}
          >
            <Video className="h-3 w-3" />
            <span>Video Sync</span>
          </button>

          <select
            aria-label="Timeline duration"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="h-6 rounded border border-orbit-border bg-orbit-panel px-1.5 text-[10px] text-orbit-text outline-none"
          >
            {DURATION_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {d}s
              </option>
            ))}
          </select>

          <select
            aria-label="Timeline FPS"
            value={fps}
            onChange={(e) => setFps(Number(e.target.value) as FpsOption)}
            className="h-6 rounded border border-orbit-border bg-orbit-panel px-1.5 text-[10px] text-orbit-text outline-none"
          >
            {FPS_OPTIONS.map((f) => (
              <option key={f} value={f}>
                {f} FPS
              </option>
            ))}
          </select>
        </div>
      </div>

      {isExpanded && (
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Playhead Scrubber Ruler */}
          <div className="flex h-7 shrink-0 items-center border-b border-orbit-border-subtle bg-orbit-panel/60 px-3">
            <div className="w-44 shrink-0 text-[10px] font-medium text-orbit-muted">
              Tracks ({activeTrackIds.length})
            </div>
            <div className="relative flex flex-1 items-center">
              <input
                type="range"
                aria-label="Timeline playhead"
                min={0}
                max={duration}
                step={0.01}
                value={currentTime}
                onChange={(e) => {
                  setPlaying(false);
                  setCurrentTime(parseFloat(e.target.value));
                }}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-orbit-elevated accent-orbit-accent"
              />
            </div>
          </div>

          {/* Track Lanes + Selected Keyframe Editor */}
          <div className="flex min-h-0 flex-1">
            <div className="flex-1 overflow-y-auto px-3 py-1.5">
              {activeTrackIds.length === 0 ? (
                <div className="flex h-full items-center justify-center text-xs text-orbit-dim">
                  Move the device or camera, click <span className="mx-1 text-orbit-text">+ Pose</span> or <span className="mx-1 text-orbit-text">+ Cam</span>, scrub the playhead, and add a second keyframe — or pick a preset in the <span className="mx-1 text-orbit-text">Animate</span> tab.
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  {activeTrackIds.map((trackId) => {
                    const def = TRACK_DEFINITIONS.find((t) => t.id === trackId);
                    const kfs = tracks[trackId] ?? [];
                    return (
                      <div
                        key={trackId}
                        className="flex h-6 items-center rounded bg-orbit-panel/50 px-2 hover:bg-orbit-panel"
                      >
                        <div className="flex w-42 shrink-0 items-center justify-between pr-2">
                          <span className="truncate text-[11px] text-orbit-muted">
                            {def?.label ?? trackId}
                          </span>
                          <button
                            type="button"
                            onClick={() => clearTrack(trackId)}
                            title="Delete track"
                            className="text-orbit-dim hover:text-red-300"
                          >
                            <Trash2 className="h-2.5 w-2.5" />
                          </button>
                        </div>

                        <div className="relative mx-2 h-4 flex-1 rounded bg-orbit-bg/60">
                          {/* Playhead Vertical Line */}
                          <div
                            className="pointer-events-none absolute top-0 bottom-0 w-px bg-orbit-accent/70"
                            style={{ left: `${(currentTime / duration) * 100}%` }}
                          />
                          {kfs.map((kf) => {
                            const isSelected =
                              selectedKeyframe?.trackId === trackId &&
                              selectedKeyframe?.keyframeId === kf.id;
                            return (
                              <button
                                key={kf.id}
                                type="button"
                                onClick={() => {
                                  setPlaying(false);
                                  setCurrentTime(kf.time);
                                  selectKeyframe({ trackId, keyframeId: kf.id });
                                }}
                                title={`${kf.time.toFixed(2)}s · ${kf.value.toFixed(2)} (${kf.easing})`}
                                className={`absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border transition-transform ${
                                  isSelected
                                    ? 'scale-125 border-white bg-orbit-accent'
                                    : 'border-orbit-accent bg-orbit-surface hover:scale-110'
                                }`}
                                style={{ left: `${(kf.time / duration) * 100}%` }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Selected Keyframe Mini-Inspector */}
            {selectedKeyframe && selectedKfObj && (
              <div className="flex w-56 shrink-0 flex-col gap-2 border-l border-orbit-border-subtle bg-orbit-panel/50 p-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-orbit-text">
                    Keyframe
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      deleteKeyframe(
                        selectedKeyframe.trackId,
                        selectedKeyframe.keyframeId,
                      )
                    }
                    className="rounded p-1 text-orbit-dim hover:bg-orbit-elevated hover:text-red-300"
                    title="Delete keyframe"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-orbit-muted">Value</span>
                  <input
                    type="number"
                    step={0.05}
                    value={Number(selectedKfObj.value.toFixed(3))}
                    onChange={(e) =>
                      updateSelectedKeyframe({
                        value: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-24 rounded border border-orbit-border bg-orbit-surface px-1.5 py-0.5 text-right font-mono text-[11px] text-orbit-text"
                  />
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-orbit-muted">Easing</span>
                  <select
                    value={selectedKfObj.easing}
                    onChange={(e) =>
                      updateSelectedKeyframe({
                        easing: e.target.value as EasingType,
                      })
                    }
                    className="w-24 rounded border border-orbit-border bg-orbit-surface px-1.5 py-0.5 text-[11px] text-orbit-text"
                  >
                    {EASING_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
