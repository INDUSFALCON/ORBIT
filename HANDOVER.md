# HANDOVER — ORBIT — 3D Mockup Studio

**Last Updated:** 2026-12-26  
**Current Milestone:** Milestones 0–12 Complete (`v0.1.0` Packaged Windows Build Ready)

---

## 1. Current Project State

All 12 milestones of **ORBIT — 3D Mockup Studio** have been implemented, unit-tested, built, and verified in both development and packaged Electron executable (`ORBIT.exe` + `ORBIT-Setup-0.1.0-x64.exe`) modes.

### Environment Verified
- **Workspace:** `G:\MyVibeCode\ORBIT`
- **OS:** Microsoft Windows 10 Pro (x64, Build 19045)
- **GPU:** NVIDIA GeForce RTX 2060 SUPER
- **Node.js:** `v26.13.0` / **npm:** `12.2.2` / **Git:** `2.55.0.windows.5`
- **Electron:** `45.7.0`
- **Blender:** `5.3.1` at `D:\SteamLibrary\steamapps\common\Blender\blender.exe`
- **FFmpeg:** Bundled `ffmpeg-static` (`6.1.1-essentials_build`) unpacked outside `app.asar`

---

## 2. Completed Functionality

- **M1 Desktop Shell:** Frameless dark studio Electron shell (`contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`), typed `contextBridge` (`window.orbitAPI`), validated IPC handlers.
- **M2 Interactive 3D Viewport:** Three.js + React Three Fiber + Drei `<Canvas>` with `OrbitControls` damping, 6 camera presets (`Hero`, `Front`, `Back`, `Left`, `Right`, `Angled`), Reset View, Contact Shadows, and toggleable floor grid.
- **M3 Device Pipeline:** Scoped `orbit-media://` protocol with HTTP `Range` support, custom `.glb`/`.gltf` loader with screen-mesh selection, Blender prep script (`scripts/blender_prepare_device.py`), and UV-calibrated iPhone-proportioned fallback chassis.
- **M4 Screenshot Importer:** PNG/JPG/JPEG/WebP import + Sample UI generator, custom GLSL `ScreenShaderMaterial` with `Cover`/`Contain`/`Stretch`, zoom, X/Y offset, and transparent PNG alpha underlay.
- **M5 Video Importer:** MP4/MOV import via `THREE.VideoTexture`, play/pause/scrub/loop controls, and deterministic `seekAndWait` sync.
- **M6 Lighting & Materials Studio:** 8 environment presets (`Studio`, `Interior`, `City`, `Courtyard`, `Forest`, `Sunrise`, `Sunset`, `Night`), key/fill/rim lights, exposure, shadow softness, and 6 hardware finish presets + custom PBR sliders.
- **M7 Background Studio:** 9 backdrop modes (`Solid`, `Linear`, `Radial`, `Mesh`, `Aurora`, `Spotlight`, `Horizon`, `Image`, `HDRI/EXR`) with palette, darken, angle, scale, and offset controls.
- **M8 Animation Timeline:** Multi-track keyframe timeline (Device, Camera, Lighting, Background, Screen), 6 easing curves, motion presets, frame stepping, and video playback sync.
- **M9 High-Res Image Export:** Dedicated offscreen MSAA `HalfFloatType` `WebGLRenderTarget` -> `OutputShader` ACESFilmic pipeline for PNG, JPG, and Transparent PNG at 1080p, 2K, and 4K across 16:9, 9:16, 1:1, and 4:5.
- **M10 Video Export:** Deterministic frame-by-frame RGBA pipe into FFmpeg H.264 MP4 (24/30/60 FPS, up to 4K) with live progress, ETA, and cancellation.
- **M11 Project Management:** Portable `.mockup` ZIP format (`manifest.json` + bundled media/HDRI/model assets), Recent Projects, 20s Autosave recovery, and Undo/Redo (`Ctrl+Z` / `Ctrl+Y` / `Ctrl+S`).
- **M12 Packaging & Optimization:** Rolldown vendor chunking, custom 256×256 icon, `electron-builder.yml` NSIS installer (`release/ORBIT-Setup-0.1.0-x64.exe`), and verified packaged `ORBIT.exe` smoke test.

---

## 3. Incomplete / Optional Follow-Up

- **External iPhone 17 Pro GLB:** Download one of the verified CC BY 4.0 Sketchfab models (`Ranguel` or `PikkmeStudios` listed in `docs/ASSET_LICENSES.md`) with your Sketchfab account, normalize it via `scripts/blender_prepare_device.py` to `public/models/iphone-17-pro.glb`, or load it directly in the Device panel.
- **Windows Code Signing:** Installer is unsigned until a code-signing certificate is configured for public distribution.

---

## 4. How to Run & Build

```bash
npm install
npm run dev       # Vite + Electron dev mode
npm test          # Vitest unit tests
npm run build     # TypeScript + Electron + Vite production build
npm run dist      # Build Windows NSIS installer in release/
```
