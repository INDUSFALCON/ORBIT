import React from 'react';
import {
  Clapperboard,
  FolderKanban,
  ImagePlus,
  Layers,
  Smartphone,
} from 'lucide-react';
import { DevicePanel } from '@/features/device/DevicePanel';
import { MediaPanel } from '@/features/media/MediaPanel';
import { ScenePanel } from '@/features/background/ScenePanel';
import { AnimationPanel } from '@/features/animation/AnimationPanel';
import { useAppStore, type SidebarTab } from '@/stores/useAppStore';

interface NavItem {
  id: SidebarTab;
  label: string;
  milestone: string;
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'device',
    label: 'Device',
    milestone: 'M3',
    summary: 'iPhone 17 Pro model selection, camera angles, and hardware framing.',
    icon: Smartphone,
  },
  {
    id: 'media',
    label: 'Media',
    milestone: 'M4–M5',
    summary: 'Import PNG, JPG, WebP screenshots and MP4/MOV screen recordings.',
    icon: ImagePlus,
  },
  {
    id: 'scene',
    label: 'Scene',
    milestone: 'M6–M7',
    summary: 'Studio lighting presets, HDRIs, and procedural shader backgrounds.',
    icon: Layers,
  },
  {
    id: 'animation',
    label: 'Animate',
    milestone: 'M8',
    summary: 'Motion presets, keyframe curves, and timeline synchronization.',
    icon: Clapperboard,
  },
  {
    id: 'projects',
    label: 'Projects',
    milestone: 'M11',
    summary: 'Create, open, save, and restore portable .mockup studio files.',
    icon: FolderKanban,
  },
];

export const LeftSidebar: React.FC = () => {
  const activeTab = useAppStore((s) => s.activeSidebarTab);
  const setActiveTab = useAppStore((s) => s.setActiveSidebarTab);
  const currentItem = NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];

  return (
    <aside className="flex shrink-0 border-r border-orbit-border bg-orbit-surface">
      {/* Tool Rail */}
      <nav
        aria-label="Primary studio modules"
        className="flex w-14 flex-col items-center gap-1 border-r border-orbit-border-subtle py-2.5"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activeTab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`group flex w-11 flex-col items-center justify-center gap-1 rounded-md py-2 transition-colors ${
                isActive
                  ? 'bg-orbit-accent-soft text-orbit-accent'
                  : 'text-orbit-muted hover:bg-orbit-elevated hover:text-orbit-text'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="text-[10px] font-medium leading-none">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Module Drawer */}
      <div className="flex w-60 flex-col overflow-y-auto bg-orbit-panel/50 p-3">
        <div className="flex items-center justify-between border-b border-orbit-border-subtle pb-2.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-orbit-text">
            {currentItem.label}
          </h2>
          {activeTab !== 'projects' ? (
            <span className="rounded bg-orbit-accent-soft px-1.5 py-0.5 text-[10px] font-medium text-orbit-accent">
              Active ·{' '}
              {activeTab === 'device'
                ? 'M3'
                : activeTab === 'media'
                  ? 'M5'
                  : activeTab === 'scene'
                    ? 'M7'
                    : 'M8'}
            </span>
          ) : (
            <span className="rounded bg-orbit-elevated px-1.5 py-0.5 text-[10px] font-medium text-orbit-muted">
              Planned · {currentItem.milestone}
            </span>
          )}
        </div>

        {activeTab === 'device' ? (
          <div className="mt-3">
            <DevicePanel />
          </div>
        ) : activeTab === 'media' ? (
          <div className="mt-3">
            <MediaPanel />
          </div>
        ) : activeTab === 'scene' ? (
          <div className="mt-3">
            <ScenePanel />
          </div>
        ) : activeTab === 'animation' ? (
          <div className="mt-3">
            <AnimationPanel />
          </div>
        ) : (
          <div className="mt-3 rounded-md border border-orbit-border-subtle bg-orbit-surface/70 p-3">
            <p className="text-xs leading-relaxed text-orbit-muted">
              {currentItem.summary}
            </p>
            <p className="mt-2.5 text-[11px] text-orbit-dim">
              Controls will activate here when {currentItem.milestone} is implemented.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
};
