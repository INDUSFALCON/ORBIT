import { create } from 'zustand';
import type { AppInfo } from '@/types/ipc';

export type SidebarTab = 'device' | 'media' | 'scene' | 'animation' | 'projects';
export type InspectorTab = 'transform' | 'lighting' | 'materials' | 'background';

interface AppState {
  projectName: string;
  activeSidebarTab: SidebarTab;
  activeInspectorTab: InspectorTab;
  isTimelineExpanded: boolean;
  isMaximized: boolean;
  appInfo: AppInfo | null;
  setActiveSidebarTab: (tab: SidebarTab) => void;
  setActiveInspectorTab: (tab: InspectorTab) => void;
  toggleTimelineExpanded: () => void;
  setIsMaximized: (value: boolean) => void;
  setAppInfo: (info: AppInfo) => void;
}

export const useAppStore = create<AppState>((set) => ({
  projectName: 'Untitled Mockup',
  activeSidebarTab: 'device',
  activeInspectorTab: 'transform',
  isTimelineExpanded: true,
  isMaximized: false,
  appInfo: null,
  setActiveSidebarTab: (tab) => set({ activeSidebarTab: tab }),
  setActiveInspectorTab: (tab) => set({ activeInspectorTab: tab }),
  toggleTimelineExpanded: () =>
    set((state) => ({ isTimelineExpanded: !state.isTimelineExpanded })),
  setIsMaximized: (value) => set({ isMaximized: value }),
  setAppInfo: (info) => set({ appInfo: info }),
}));
