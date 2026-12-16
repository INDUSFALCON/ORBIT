# Changelog

All notable changes to **ORBIT — 3D Mockup Studio** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added (Milestone 1 — Desktop Application Foundation)
- Initialized `package.json` with Electron 45.7.0, React 19.3.1, TypeScript 7.0.2, Vite 8.4.4, Tailwind CSS 3.4, Zustand 5.1, and Lucide Icons.
- Implemented secure Electron main process (`electron/main.ts`) with `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, CSP headers, and sender validation (`electron/ipc/validators.ts`).
- Implemented typed `contextBridge` API (`electron/preload.ts`, `src/types/ipc.ts`, `src/services/orbitApi.ts`) for app info and custom titlebar window controls.
- Built dark studio UI shell (`TopToolbar`, `LeftSidebar`, `RightInspector`, `BottomTimelineShell`, `ViewportPlaceholder`, `ErrorBoundary`).
- Verified TypeScript, Vite/Electron production builds, and automated Electron smoke test (`ORBIT_SMOKE_TEST=1`).

### Added (Milestone 0 — Project Initialization)
- Completed local environment and GitHub repository inspection (`G:\MyVibeCode\ORBIT`).
- Added `.gitignore` for Node, Electron, temporary renders, unverified 3D assets, and environment secrets.
- Created canonical project documentation:
  - `README.md`
  - `AGENTS.md`
  - `HANDOVER.md`
  - `docs/PROJECT_PLAN.md`
  - `docs/ARCHITECTURE.md`
  - `docs/PROGRESS.md`
  - `docs/DECISIONS.md`
  - `docs/TESTING.md`
  - `docs/ASSET_LICENSES.md`
