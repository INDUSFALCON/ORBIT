import React, { useState } from 'react';
import { Clapperboard, Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  getCurrentTrackValue,
  useTimelineStore,
} from '@/stores/useTimelineStore';
import { TRACK_DEFINITIONS, type AnimTrackId } from '@/types/animation';

const MOTION_PRESETS: Array<{
  id: 'hero-float' | 'spin-360' | 'zoom-reveal' | 'dolly-sweep';
  title: string;
  subtitle: string;
}> = [
  {
    id: 'hero-float',
    title: 'Hero Float & Tilt',
    subtitle: 'Gentle vertical levitation and subtle Y/X showcase sway',
  },
  {
    id: 'spin-360',
    title: '360° Turntable Spin',
    subtitle: 'Smooth full-rotation reveal highlighting front & rear optics',
  },
  {
    id: 'zoom-reveal',
    title: 'Expo Zoom Reveal',
    subtitle: 'Dynamic camera push-in with key light sweep',
  },
  {
    id: 'dolly-sweep',
    title: 'Cinematic Dolly Sweep',
    subtitle: 'Arcing lateral camera sweep with rotating backdrop',
  },
];

export const AnimationPanel: React.FC = () => {
  const currentTime = useTimelineStore((s) => s.currentTime);
  const addOrUpdateKeyframe = useTimelineStore((s) => s.addOrUpdateKeyframe);
  const applyMotionPreset = useTimelineStore((s) => s.applyMotionPreset);
  const clearAllKeyframes = useTimelineStore((s) => s.clearAllKeyframes);
  const tracks = useTimelineStore((s) => s.tracks);

  const [selectedTrack, setSelectedTrack] = useState<AnimTrackId>('device.rotY');
  const activeCount = Object.keys(tracks).length;

  const handleAddSingleTrackKey = () => {
    const val = getCurrentTrackValue(selectedTrack);
    addOrUpdateKeyframe(selectedTrack, currentTime, val, 'easeInOut');
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Motion Presets */}
      <div className="rounded-md border border-orbit-border-subtle bg-orbit-surface/70 p-3">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-orbit-text">
          <Sparkles className="h-3.5 w-3.5 text-orbit-accent" />
          <span>Motion Presets</span>
        </div>
        <p className="mt-1 text-[11px] text-orbit-muted">
          Populates editable keyframes on the timeline below.
        </p>

        <div className="mt-2.5 flex flex-col gap-1.5">
          {MOTION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyMotionPreset(preset.id)}
              className="rounded border border-orbit-border bg-orbit-panel p-2 text-left transition-colors hover:border-orbit-accent/50 hover:bg-orbit-elevated"
            >
              <div className="text-xs font-medium text-orbit-text">
                {preset.title}
              </div>
              <div className="mt-0.5 text-[10px] text-orbit-muted">
                {preset.subtitle}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Add Any Track Keyframe */}
      <div className="rounded-md border border-orbit-border-subtle bg-orbit-surface/70 p-3">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-orbit-text">
          <Clapperboard className="h-3.5 w-3.5 text-orbit-accent" />
          <span>Keyframe Property</span>
        </div>
        <select
          value={selectedTrack}
          onChange={(e) => setSelectedTrack(e.target.value as AnimTrackId)}
          className="mt-2 w-full rounded border border-orbit-border bg-orbit-panel px-2 py-1.5 text-xs text-orbit-text outline-none focus:border-orbit-accent"
        >
          {TRACK_DEFINITIONS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.group} · {t.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleAddSingleTrackKey}
          className="mt-2 flex w-full items-center justify-center gap-1.5 rounded bg-orbit-accent px-2.5 py-1.5 text-xs font-medium text-white hover:bg-orbit-accent-hover"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Key at {currentTime.toFixed(2)}s</span>
        </button>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={clearAllKeyframes}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded border border-orbit-border bg-orbit-panel px-2.5 py-1.5 text-xs text-orbit-muted hover:text-red-300"
          >
            <Trash2 className="h-3 w-3" />
            <span>Clear All Keyframes ({activeCount})</span>
          </button>
        )}
      </div>
    </div>
  );
};
