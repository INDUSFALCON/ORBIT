import React from 'react';
import { Box, ShieldCheck } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';

export const ViewportPlaceholder: React.FC = () => {
  const appInfo = useAppStore((s) => s.appInfo);

  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-orbit-bg">
      {/* Subtle studio grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 45%, rgba(139, 92, 246, 0.18), transparent 55%), linear-gradient(to right, #1f1f2b 1px, transparent 1px), linear-gradient(to bottom, #1f1f2b 1px, transparent 1px)',
          backgroundSize: '100% 100%, 40px 40px, 40px 40px',
        }}
      />

      {/* Top-left HUD */}
      <div className="pointer-events-none absolute left-4 top-3 flex flex-col gap-0.5">
        <span className="text-xs font-semibold text-orbit-text">
          ORBIT 3D Viewport
        </span>
        <span className="text-[11px] text-orbit-muted">
          Milestone 1 Foundation Active · 3D Canvas integrates in Milestone 2
        </span>
      </div>

      {/* Center Status Card */}
      <div className="relative z-10 flex max-w-md flex-col items-center rounded-xl border border-orbit-border bg-orbit-surface/90 p-6 text-center shadow-2xl backdrop-blur">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-orbit-accent-soft text-orbit-accent ring-1 ring-orbit-accent/30">
          <Box className="h-5 w-5" />
        </div>
        <h1 className="mt-3 text-sm font-semibold text-orbit-text">
          Desktop Application Foundation Ready
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-orbit-muted">
          Electron shell, typed IPC bridge, and dark studio workspace are verified. Three.js + React Three Fiber scene integration starts next in Milestone 2.
        </p>

        <div className="mt-4 flex w-full items-center justify-between rounded-md border border-orbit-border-subtle bg-orbit-panel px-3 py-2 text-[11px]">
          <span className="flex items-center gap-1.5 text-orbit-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Context Isolation &amp; Sandbox
          </span>
          <span className="font-mono text-orbit-text">
            {appInfo ? `Electron ${appInfo.electronVersion}` : 'Connecting IPC...'}
          </span>
        </div>
      </div>
    </main>
  );
};
