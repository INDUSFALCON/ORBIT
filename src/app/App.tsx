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

    const unsubscribe = orbitClient.onWindowMaximizedChange((maximized) => {
      if (mounted) setIsMaximized(maximized);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [setAppInfo, setIsMaximized]);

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
