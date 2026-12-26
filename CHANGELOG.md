# Changelog

All notable changes to **ORBIT — 3D Mockup Studio** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Fixed (GLB Screen Replacement & UV Mapping)
- Upgraded `GLBDeviceModel` and `glbScreenUtils.ts` with multi-signal screen mesh scoring (mesh name, material name, texture name, and smartphone display aspect ratio while excluding glass/frame parts) and unique per-mesh IDs.
- Added automatic planar `[0..1]` UV normalization (`Auto`, `Planar`, `Raw UV`) for atlas-packed or non-standard GLB screen meshes, `DoubleSide` + `polygonOffset` in `ScreenShaderMaterial`, plus `Flip X`, `Flip Y`, `Rotate 90°`, and **Pick in 3D** click-selection in `DevicePanel`.
- Added unit tests (`src/three/glbScreenUtils.test.ts`, 9/9 tests passing).

### Added (Milestone 12 — Optimization and Distribution)
- Configured Rolldown chunk splitting (`three-vendor`, `ui-vendor`) in `vite.config.mts`.
- Added procedural 256×256 app icon generator (`scripts/generate_icon.mjs` -> `resources/icons/icon.png`) and BrowserWindow icon integration.
- Configured `electron-builder.yml` with Windows NSIS installer, `.mockup` file association, and `asarUnpack` for `ffmpeg-static`.
- Built and verified packaged `ORBIT.exe` (`isPackaged: true`, FFmpeg + WebGL verified) and `ORBIT-Setup-0.1.0-x64.exe`.

### Added (Milestone 11 — Project Management)
- Implemented portable `.mockup` ZIP archive format (`electron/services/projectService.ts`, `electron/ipc/projectHandlers.ts`) bundling `manifest.json` and imported media/HDRI/model assets.
- Added `useProjectStore`, `projectSerializer.ts`, Recent Projects history, and 20-second Autosave with startup recovery prompt (`ProjectsPanel`).
- Added Undo/Redo history (`useHistoryStore`) with `Ctrl+Z`, `Ctrl+Y`, and `Ctrl+S` shortcuts in `TopToolbar` and `App`.

### Added (Milestone 10 — Video Export)
- Integrated `ffmpeg-static` (FFmpeg 6.1.1) and `FfmpegExportService` (`electron/services/ffmpegService.ts`) with validated `stdin` rawvideo -> H.264 MP4 encoding and cancellation cleanup.
- Built deterministic frame-stepping video export (`src/features/export/videoExporter.ts`) synchronizing timeline tracks and screen video frames across 24/30/60 FPS up to 4K.
- Enabled Video (MP4) mode in `ExportModal` with live frame progress, ETA, and cancellation.

### Added (Milestone 9 — High-Resolution Image Export)
- Implemented dedicated offscreen MSAA `WebGLRenderTarget` + `OutputShader` ACESFilmic pipeline (`src/three/exportBridge.ts`) supporting 1080p, 2K, and 4K across 16:9, 9:16, 1:1, and 4:5 aspect ratios.
- Added PNG, JPG, and alpha-cutout Transparent PNG encoding and validated native save IPC (`electron/ipc/exportHandlers.ts`).
- Built `ExportModal` (`src/features/export/ExportModal.tsx`) and enabled TopToolbar `Export` CTA.

### Added (Milestone 8 — Animation Timeline)
- Implemented deterministic keyframe evaluation engine (`src/utils/keyframeEvaluator.ts`, `src/types/animation.ts`) with Vitest unit test coverage (`npm test`).
- Built `useTimelineStore`, `cameraBridge`, and `TimelineSceneSync` animating device transforms, camera pose, lighting, background, and synchronized screen video playback.
- Replaced the bottom timeline placeholder with `TimelinePanel` and added `AnimationPanel` motion presets (`Hero Float`, `360° Spin`, `Expo Zoom Reveal`, `Cinematic Dolly Sweep`).

### Added (Milestone 7 — Background Studio)
- Implemented `BackgroundRig`, `useBackgroundStore`, and `BackgroundPanel` supporting 9 backdrop modes: Solid, Linear, Radial, Mesh, Aurora, Spotlight, Horizon, Custom Image, and HDRI/EXR (`RGBELoader` / `EXRLoader`) with Darken, Rotation, Scale, and Offset controls.
- Added curated studio moods in `ScenePanel` (`LeftSidebar` -> `Scene`).

### Added (Milestone 6 — Lighting and Materials)
- Added 8 studio lighting presets (`Studio`, `Interior`, `City`, `Courtyard`, `Forest`, `Sunrise`, `Sunset`, `Night`) and real-time key/fill/rim/exposure/shadow controls (`useLightingStore`, `LightingPanel`, `StagingLights`).
- Added 6 titanium/chassis material presets and real-time frame color, roughness, metalness, glass reflectivity, screen brightness, and lens controls (`useMaterialsStore`, `MaterialsPanel`).

### Added (Milestone 5 — Video Importer)
- Implemented `ScreenVideoController` (`src/services/videoController.ts`) and extended `useScreenTexture` for `THREE.VideoTexture` playback, scrubbing, looping, and deterministic `seekAndWait` synchronization.
- Added MP4/MOV import and interactive video scrubber/transport controls in `MediaPanel`.

### Added (Milestone 4 — Screenshot Importer)
- Implemented `useMediaStore`, `useScreenTexture`, and custom GLSL `ScreenShaderMaterial` (`src/three/screenTextureUtils.ts`) with `Cover`, `Contain`, `Stretch`, zoom/crop, X/Y offset, and transparent PNG alpha compositing.
- Added `MediaPanel` (`src/features/media/MediaPanel.tsx`) supporting PNG, JPG, JPEG, WebP import and built-in Sample UI showcase generation.

### Added (Milestone 3 — Device Model Pipeline)
- Verified CC BY 4.0 licensing metadata for Ranguel and PikkmeStudios iPhone 17 Pro candidates in `docs/ASSET_LICENSES.md`.
- Implemented scoped `orbit-media://` protocol with HTTP `Range` support and validated native file dialogs (`electron/ipc/mediaHandlers.ts`, `electron/services/mediaRegistry.ts`).
- Added Blender 5.3 device preparation CLI script (`scripts/blender_prepare_device.py`).
- Implemented `DeviceRig`, `GLBDeviceModel`, `CalibrationDeviceMesh`, `useDeviceStore`, and `DevicePanel` supporting custom `.glb`/`.gltf` loading, display-mesh assignment, and a UV-calibrated iPhone-proportioned fallback chassis.

### Added (Milestone 2 — 3D Viewport)
- Integrated Three.js, React Three Fiber, and Drei into the viewport (`OrbitScene`, `CameraRig`, `StagingLights`, `DeviceStagePlaceholder`, `ViewportCanvas`).
- Added smooth camera preset transitions (`Hero`, `Front`, `Back`, `Left`, `Right`, `Angled`), `OrbitControls` damping, reset view, and toggleable floor grid.
- Added offline procedural studio IBL lighting (`Lightformer` panels), key/fill/rim lights, and `ContactShadows`.
- Wired real-time `Pose` Inspector controls (`SliderControl` for Position X/Y/Z, Rotation Pitch/Yaw/Roll, Uniform Scale, Reset).
- Extended Electron automated smoke test to verify `<canvas>` WebGL mounting (`hasCanvas: true`).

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
