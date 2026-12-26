import React, { useEffect } from 'react';
import { ErrorBoundary } from './ErrorBoundary';
import { TopToolbar } from '@/components/layout/TopToolbar';
import { LeftSidebar } from '@/components/layout/LeftSidebar';
import { RightInspector } from '@/components/layout/RightInspector';
import { TimelinePanel } from '@/features/animation/TimelinePanel';
import { ExportModal } from '@/features/export/ExportModal';
import { ViewportCanvas } from '@/features/viewport/ViewportCanvas';
import { orbitClient } from '@/services/orbitApi';
import { useAppStore } from '@/stores/useAppStore';
import { useBackgroundStore } from '@/stores/useBackgroundStore';
import { useHistoryStore } from '@/stores/useHistoryStore';
import { useLightingStore } from '@/stores/useLightingStore';
import { useMaterialsStore } from '@/stores/useMaterialsStore';
import { useMediaStore } from '@/stores/useMediaStore';
import { useProjectStore } from '@/stores/useProjectStore';
import { useTimelineStore } from '@/stores/useTimelineStore';
import { useViewportStore } from '@/stores/useViewportStore';

export const App: React.FC = () => {
  const setAppInfo = useAppStore((s) => s.setAppInfo);
  const setIsMaximized = useAppStore((s) => s.setIsMaximized);

  useEffect(() => {
    let mounted = true;

    void orbitClient.getAppInfo().then((info) => {
      if (mounted) setAppInfo(info);
    });

    void orbitClient.isWindowMaximized().then((maximized) => {
      if (mounted) setIsMaximized(maximized);
    });

    void useProjectStore.getState().checkAutosaveRecovery();
    useHistoryStore.getState().initHistory();

    const unsubscribe = orbitClient.onWindowMaximizedChange((maximized) => {
      if (mounted) setIsMaximized(maximized);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [setAppInfo, setIsMaximized]);

  // Debounced history capture + dirty flag + 20s autosave
  useEffect(() => {
    let historyTimer: number | null = null;
    const onSceneChange = () => {
      if (useTimelineStore.getState().isPlaying) return;
      useProjectStore.getState().markDirty();
      if (historyTimer !== null) window.clearTimeout(historyTimer);
      historyTimer = window.setTimeout(() => {
        useHistoryStore.getState().recordCurrentState();
      }, 300);
    };

    const unsubs = [
      useViewportStore.subscribe(onSceneChange),
      useLightingStore.subscribe(onSceneChange),
      useMaterialsStore.subscribe(onSceneChange),
      useBackgroundStore.subscribe(onSceneChange),
      useMediaStore.subscribe(onSceneChange),
      useTimelineStore.subscribe((state, prev) => {
        if (state.tracks !== prev.tracks || state.duration !== prev.duration) {
          onSceneChange();
        }
      }),
    ];

    const autosaveInterval = window.setInterval(() => {
      void useProjectStore.getState().performAutosave();
    }, 20000);

    return () => {
      if (historyTimer !== null) window.clearTimeout(historyTimer);
      window.clearInterval(autosaveInterval);
      for (const unsub of unsubs) unsub();
    };
  }, []);

  // Global keyboard shortcuts (Ctrl+Z, Ctrl+Y / Ctrl+Shift+Z, Ctrl+S)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (!e.ctrlKey && !e.metaKey) return;

      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        useHistoryStore.getState().undo();
      } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
        e.preventDefault();
        useHistoryStore.getState().redo();
      } else if (key === 's') {
        e.preventDefault();
        void useProjectStore.getState().saveProject();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <ErrorBoundary>
      <div className="flex h-screen w-screen flex-col overflow-hidden bg-orbit-bg text-orbit-text">
        <TopToolbar />
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <LeftSidebar />
          <ViewportCanvas />
          <RightInspector />
        </div>
        <TimelinePanel />
        <ExportModal />
      </div>
    </ErrorBoundary>
  );
};

export default App;
