# Progress Tracker — ORBIT — 3D Mockup Studio

**Current Milestone:** Milestone 12 — Optimization and Distribution (Complete)  
**Status:** All Milestones (0–12) implemented and verified (`vitest` 7/7, `tsc`, Vite + Electron build, packaged `ORBIT.exe` smoke test & `ORBIT-Setup-0.1.0-x64.exe` NSIS installer built)  
**Last Updated:** 2026-12-26

---

## Milestone Checklist

- [x] **Milestone 0 — Project Initialization**
  - [x] Inspect local directory `G:\MyVibeCode\ORBIT`
  - [x] Inspect installed tools (`Node.js v26.13.0`, `npm 12.2.2`, `Git 2.55.0`; noted `Blender` at `D:\SteamLibrary\steamapps\common\Blender\blender.exe`, `FFmpeg` missing)
  - [x] Inspect Git & GitHub remote (`https://github.com/INDUSFALCON/ORBIT.git`, empty remote, `main` branch)
  - [x] Create `.gitignore`
  - [x] Create canonical documentation (`README.md`, `AGENTS.md`, `HANDOVER.md`, `CHANGELOG.md`, `docs/*`)
  - [x] User review and approval to proceed autonomously
- [x] **Milestone 1 — Desktop Application Foundation**
  - [x] Initialize `package.json`, TypeScript configs (`tsconfig.json`, `tsconfig.node.json`), Vite (`vite.config.mts`), Tailwind CSS (`tailwind.config.cjs`)
  - [x] Implement secure Electron main (`electron/main.ts`), sandboxed preload (`electron/preload.ts`), and validated IPC (`electron/ipc/`)
  - [x] Build dark studio layout shell (`TopToolbar`, `LeftSidebar`, `RightInspector`, `BottomTimelineShell`, `ViewportPlaceholder`)
  - [x] Verify `npm run build` (`tsc` + Vite) and Electron `ORBIT_SMOKE_TEST=1` (`SMOKE_TEST_PASS` on Electron 45.7.0)
- [x] **Milestone 2 — 3D Viewport**
  - [x] Install `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`
  - [x] Create `src/types/scene.ts` and `src/stores/useViewportStore.ts`
  - [x] Implement `OrbitScene`, `CameraRig` (smooth preset transitions + damping), `StagingLights` (offline Lightformer IBL + shadows + grid), and `DeviceStagePlaceholder` (M2 calibration proxy)
  - [x] Implement `ViewportCanvas` HUD + bottom floating camera preset bar (`Hero`, `Front`, `Back`, `Left`, `Right`, `Angled`, `Reset`, `Grid`)
  - [x] Wire live `Pose` Inspector sliders (`Position`, `Rotation`, `Scale`, `Reset`) and toolbar `Reset View` / `Grid`
  - [x] Verify `npm run build` and Electron smoke test (`hasCanvas: true`)
- [x] **Milestone 3 — iPhone 17 Pro Model**
  - [x] Verified CC BY 4.0 license metadata via Sketchfab API for Ranguel and PikkmeStudios candidates in `docs/ASSET_LICENSES.md`
  - [x] Implemented scoped `orbit-media://` custom protocol with Range support and native file dialog IPC (`electron/services/mediaRegistry.ts`, `electron/ipc/mediaHandlers.ts`)
  - [x] Created Blender 5.3 asset normalization & GLB export script (`scripts/blender_prepare_device.py`)
  - [x] Implemented `DeviceRig`, `GLBDeviceModel` (auto-normalize + mesh screen selector + disposal), and `CalibrationDeviceMesh` (titanium frame, side buttons, triple rear lenses, front glass, UV-clean `[0..1]` rounded screen)
  - [x] Built `DevicePanel` in Left Sidebar for loading custom `.glb`/`.gltf` models and selecting display surface mesh
  - [x] Verified `npm run build` and Electron smoke test (`hasCanvas: true`)
- [x] **Milestone 4 — Screenshot Importer**
  - [x] Created `src/types/media.ts` and `src/stores/useMediaStore.ts`
  - [x] Implemented custom GLSL `ScreenShaderMaterial` (`src/three/screenTextureUtils.ts`) supporting `Cover`, `Contain`, `Stretch`, zoom/crop, X/Y offset, transparent PNG alpha compositing, and no edge-smearing
  - [x] Implemented `useScreenTexture` hook with sRGB + max anisotropy + automatic GPU texture disposal
  - [x] Built `MediaPanel` (`src/features/media/MediaPanel.tsx`) with PNG/JPG/JPEG/WebP import, Sample UI generator, Fit Mode, Zoom, Offset X/Y, and Alpha Underlay color
  - [x] Verified `npm run build` and Electron smoke test (`hasCanvas: true`)
- [x] **Milestone 5 — Video Importer**
  - [x] Implemented `ScreenVideoController` (`src/services/videoController.ts`) for play/pause/seek/loop and deterministic `seekAndWait` frame synchronization
  - [x] Extended `useScreenTexture` to bind `THREE.VideoTexture` with `loadedmetadata`, `timeupdate`, `ended`, and codec error reporting
  - [x] Added MP4/MOV import and Video Playback transport/scrubber controls to `MediaPanel`
  - [x] Verified `npm run build` and Electron smoke test (`hasCanvas: true`)
- [x] **Milestone 6 — Lighting and Materials**
  - [x] Implemented `useLightingStore` and all 8 lighting presets (`Studio`, `Interior`, `City`, `Courtyard`, `Forest`, `Sunrise`, `Sunset`, `Night`)
  - [x] Wired real-time key azimuth/elevation, key/fill/rim intensities & colors, environment intensity/rotation, exposure, and shadow intensity/softness in `StagingLights`
  - [x] Implemented `useMaterialsStore` and 6 hardware finish presets (`Black Ti`, `Natural Ti`, `White Ti`, `Desert Ti`, `Stealth`, `Chrome`)
  - [x] Built `LightingPanel` and `MaterialsPanel` in Right Inspector
  - [x] Verified `npm run build` and Electron smoke test (`hasCanvas: true`)
- [x] **Milestone 7 — Background Studio**
  - [x] Implemented `useBackgroundStore` and `BackgroundRig` fullscreen GLSL backdrop shader supporting Solid, Linear, Radial, Mesh, Aurora, Spotlight, Horizon, Custom Image, and Equirectangular HDRI/EXR (`RGBELoader`/`EXRLoader`)
  - [x] Built `BackgroundPanel` (Right Inspector `BG`) and `ScenePanel` (Left Sidebar `Scene` curated studio moods)
  - [x] Verified `npm run build` and Electron smoke test (`hasCanvas: true`)
- [x] **Milestone 8 — Animation Timeline**
  - [x] Installed `gsap` and `vitest`
  - [x] Implemented `src/types/animation.ts`, `src/utils/keyframeEvaluator.ts` (Linear, Ease In/Out/InOut, Expo Out, Back Out), and unit tests (`src/utils/keyframeEvaluator.test.ts`, 4/4 passing)
  - [x] Implemented `useTimelineStore`, `cameraBridge`, and `TimelineSceneSync` (60 FPS deterministic evaluation + screen video playback sync)
  - [x] Built `TimelinePanel` (transport controls, frame stepping, loop, video sync, duration/FPS selectors, keyframe diamonds, easing & value editor) and `AnimationPanel` (4 motion presets + per-track keyframing)
  - [x] Verified `npm test`, `npm run build`, and Electron smoke test (`hasCanvas: true`)
- [x] **Milestone 9 — High-Resolution Image Export**
  - [x] Created `src/types/export.ts`, `src/utils/exportDimensions.ts`, and unit tests (`src/utils/exportDimensions.test.ts`)
  - [x] Implemented `HighResExportBridge` (`src/three/exportBridge.ts`) rendering to MSAA `HalfFloatType` `WebGLRenderTarget` -> `OutputShader` (`ACES_FILMIC_TONE_MAPPING` + `SRGB_TRANSFER`) -> PNG / JPG / Transparent PNG
  - [x] Implemented validated image save IPC (`electron/ipc/exportHandlers.ts`)
  - [x] Built `ExportModal` (`src/features/export/ExportModal.tsx`) wired to TopToolbar `Export` CTA
  - [x] Verified `npm test` (6/6), `npm run build`, and Electron smoke test (`hasCanvas: true`)
- [x] **Milestone 10 — Video Export**
  - [x] Installed `ffmpeg-static` (`6.1.1-essentials_build`, GPL-3.0-or-later) and implemented `FfmpegExportService` (`electron/services/ffmpegService.ts`) with system FFmpeg fallback and `app.asar.unpacked` resolution
  - [x] Implemented deterministic frame-stepping video pipeline (`src/features/export/videoExporter.ts`) syncing timeline keyframes and `videoController.seekAndWait` before capturing RGBA frames to FFmpeg stdin
  - [x] Enabled Video (MP4) export tab in `ExportModal` (1080p/2K/4K, 16:9/9:16/1:1/4:5, 24/30/60 FPS, progress bar, ETA, Cancel)
  - [x] Verified `npm test` (6/6), `npm run build`, and Electron smoke test (`ffmpeg.available: true`)
- [x] **Milestone 11 — Project Management**
  - [x] Installed `jszip` and implemented `projectService.ts` + `projectHandlers.ts` for portable `.mockup` ZIP archives (`manifest.json` + bundled screen/background/HDRI/device assets)
  - [x] Implemented `projectSerializer.ts`, `useProjectStore`, Recent Projects persistence, and 20s Autosave + Crash Recovery banner
  - [x] Implemented snapshot-based Undo/Redo (`useHistoryStore`) and keyboard shortcuts (`Ctrl+Z`, `Ctrl+Y`, `Ctrl+S`)
  - [x] Built `ProjectsPanel` in Left Sidebar and wired TopToolbar Undo/Redo/Save/dirty state
  - [x] Added round-trip serializer unit test (`src/services/projectSerializer.test.ts`, 7/7 total passing)
- [x] **Milestone 12 — Optimization and Distribution**
  - [x] Configured Rolldown chunk splitting in `vite.config.mts` (`three-vendor`, `ui-vendor`) eliminating large-bundle warnings
  - [x] Generated 256×256 app icon (`scripts/generate_icon.mjs` -> `resources/icons/icon.png`) and wired BrowserWindow icon
  - [x] Configured `electron-builder.yml` (NSIS installer, `asarUnpack` for `ffmpeg-static`, `.mockup` file association)
  - [x] Built `release/win-unpacked/ORBIT.exe` and `release/ORBIT-Setup-0.1.0-x64.exe` via `npm run dist`
  - [x] Verified packaged `ORBIT.exe` offline smoke test (`isPackaged: true`, `ffmpeg.available: true`, `hasCanvas: true`)

---

## Remaining Manual / Optional Items

1. **External iPhone 17 Pro GLB Download:** Sketchfab CC BY 4.0 candidates (`Ranguel` and `PikkmeStudios`) require a free Sketchfab account login to download. Once downloaded, run `scripts/blender_prepare_device.py` with Blender (`D:\SteamLibrary\steamapps\common\Blender\blender.exe`) to export `public/models/iphone-17-pro.glb`, or load the `.glb` directly inside the ORBIT `Device` panel.
2. **Code Signing:** Windows builds are currently unsigned (`no code signing certificate configured`); distribute with standard SmartScreen notice or sign before public release.
