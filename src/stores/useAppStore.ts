import { create } from 'zustand';
import type { AppInfo } from '@/types/ipc';

export type SidebarTab = 'device' | 'media' | 'scene' | 'animation' | 'projects';
export type InspectorTab = 'transform' | 'lighting' | 'materials' | 'background';

interface AppState {
  projectName: string;
  activeSidebarTab: SidebarTab;
  activeInspectorTab: InspectorTab;
  isTimelineExpanded: boolean;
  isExportModalOpen: boolean;
  isMaximized: boolean;
  appInfo: AppInfo | null;
  setActiveSidebarTab: (tab: SidebarTab) => void;
  setActiveInspectorTab: (tab: InspectorTab) => void;
  toggleTimelineExpanded: () => void;
  setExportModalOpen: (open: boolean) => void;
  setProjectName: (name: string) => void;
  setIsMaximized: (value: boolean) => void;
  setAppInfo: (info: AppInfo) => void;
}

export const useAppStore = create<AppState>((set) => ({
  projectName: 'Untitled Mockup',
  activeSidebarTab: 'device',
  activeInspectorTab: 'transform',
  isTimelineExpanded: true,
  isExportModalOpen: false,
  isMaximized: false,
  appInfo: null,
  setActiveSidebarTab: (tab) => set({ activeSidebarTab: tab }),
  setActiveInspectorTab: (tab) => set({ activeInspectorTab: tab }),
  toggleTimelineExpanded: () =>
    set((state) => ({ isTimelineExpanded: !state.isTimelineExpanded })),
  setExportModalOpen: (isExportModalOpen) => set({ isExportModalOpen }),
  setProjectName: (projectName) => set({ projectName }),
  setIsMaximized: (value) => set({ isMaximized: value }),
  setAppInfo: (info) => set({ appInfo: info }),
}));
