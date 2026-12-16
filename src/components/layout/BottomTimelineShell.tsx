import React from 'react';
import { ChevronDown, ChevronUp, Play, SkipBack, SkipForward } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';

export const BottomTimelineShell: React.FC = () => {
  const isExpanded = useAppStore((s) => s.isTimelineExpanded);
  const toggleExpanded = useAppStore((s) => s.toggleTimelineExpanded);

  return (
    <section
      aria-label="Animation Timeline"
      className={`shrink-0 border-t border-orbit-border bg-orbit-surface transition-all ${
        isExpanded ? 'h-40' : 'h-9'
      }`}
    >
      {/* Timeline Header Bar */}
      <div className="flex h-9 items-center justify-between border-b border-orbit-border-subtle px-3">
        <div className="flex items-center gap-3">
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

          <span className="rounded bg-orbit-elevated px-1.5 py-0.5 text-[10px] font-medium text-orbit-muted">
            Planned · M8
          </span>
        </div>

        {/* Transport Controls (Disabled until M8) */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled
            title="Jump to Start — Planned (Milestone 8)"
            className="flex h-6 w-6 cursor-not-allowed items-center justify-center rounded text-orbit-dim/60"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled
            title="Play / Pause — Planned (Milestone 8)"
            className="flex h-6 w-6 cursor-not-allowed items-center justify-center rounded bg-orbit-elevated/60 text-orbit-dim/60"
          >
            <Play className="h-3 w-3" />
          </button>
          <button
            type="button"
            disabled
            title="Jump to End — Planned (Milestone 8)"
            className="flex h-6 w-6 cursor-not-allowed items-center justify-center rounded text-orbit-dim/60"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
          <span className="ml-2 font-mono text-[11px] text-orbit-dim">
            00:00.00 / 00:05.00
          </span>
        </div>
      </div>

      {isExpanded && (
        <div className="flex h-[calc(100%-2.25rem)] items-center justify-center px-4">
          <p className="text-xs text-orbit-dim">
            Multi-track keyframe timeline (Device, Camera, Lighting, Background, Video Sync) activates in Milestone 8.
          </p>
        </div>
      )}
    </section>
  );
};
