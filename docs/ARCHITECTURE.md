# Architecture — ORBIT — 3D Mockup Studio

This document defines the technical architecture for ORBIT across Electron, React, Three.js, media handling, animation, export, and project persistence.

---

## 1. High-Level System Architecture

ORBIT follows a strict **two-process Electron architecture** with zero Node.js privileges in the renderer:

```text
+-------------------------------------------------------------------+
|                     ELECTRON MAIN PROCESS                         |
|  - BrowserWindow lifecycle & security policy                      |
|  - Typed IPC handlers (Zod/schema-validated payloads)             |
|  - Native file dialogs (open media, save export, open/save .mockup)|
|  - Custom local media protocol (orbit-media://) with path guards  |
|  - FFmpeg process orchestration & progress streaming              |
|  - .mockup archive packaging / extraction & autosave manager      |
+---------------------------------+---------------------------------+
                                  | contextBridge (electron/preload.ts)
                                  v
+-------------------------------------------------------------------+
|                   RENDERER PROCESS (React + Vite)                 |
|  - Dark Studio UI Shell (Toolbar, Sidebars, Timeline)             |
|  - Zustand Stores (Scene, Timeline, Media, Export, Project, UI)   |
|  - Three.js / React Three Fiber 3D Viewport                       |
|  - Deterministic Keyframe Evaluator                               |
|  - Offscreen High-Res Frame & Still Renderer                      |
+-------------------------------------------------------------------+
```

---

## 2. Electron & Security Architecture

### Window Configuration
- `contextIsolation: true`
- `nodeIntegration: false`
- `sandbox: true`
- `webSecurity: true`
- External links (if any, e.g., license attribution links) are opened via `shell.openExternal` only after strict `https:` validation—never navigated inside the app window.

### Typed IPC Bridge (`electron/preload.ts`)
The preload script exposes a single frozen `window.orbitAPI` object containing domain-scoped methods (e.g., `dialog.openMedia`, `dialog.saveExport`, `project.save`, `project.open`, `export.startVideo`, `export.writeFrame`, `export.finishVideo`, `app.getVersion`).

### Input Validation
Every IPC handler in `electron/ipc/` validates:
- Argument types and bounds (e.g., width/height/fps ranges).
- Canonicalized file paths (`path.resolve`) and allowed extensions (`.png`, `.jpg`, `.jpeg`, `.webp`, `.mp4`, `.mov`, `.hdr`, `.exr`, `.mockup`).
- Only files explicitly selected by the user via native OS dialogs or created inside the managed app workspace/project directory are readable via the custom `orbit-media://` protocol.

---

## 3. React & State Architecture

### UI Layout Structure
Inspired by professional dark desktop creative tools:
- **Top Toolbar:** Brand mark, active project title + dirty indicator, Undo/Redo, Camera/View quick controls, Preview toggle, Export CTA.
- **Left Sidebar:** Primary tool rails (`Device`, `Media`, `Scene`, `Animation`, `Projects`).
- **Center Canvas:** Full-bleed interactive R3F `<Canvas>` with viewport HUD overlays (camera angle pills, gizmo/orbit hints, resolution aspect frame guide).
- **Right Inspector:** Context-sensitive property controls (`Transform`, `Lighting`, `Materials`, `Background`, `Screen Fit`).
- **Bottom Panel:** Collapsible Animation Timeline (playback transport, scrubber, multi-track keyframe lanes, easing inspector).

### Zustand State Design (Performance-Critical)
To prevent 60 FPS animation playback from triggering React tree re-renders:
1. **Persistent Document State (`useSceneStore`):** Device transform, material params, lighting preset/sliders, background config, media descriptors, keyframes, export settings. Supports undo/redo history snapshots (temporal middleware or clean command stack).
2. **Transient Playback State (`usePlaybackStore` / mutable refs):** `currentTime`, `isPlaying`, `duration`, `fps`. During playback, `useFrame` reads the current time via `store.getState()` and writes directly to Three.js object refs (`deviceGroupRef`, `cameraRef`, light refs), keeping React UI updates throttled (e.g., playhead UI synced via lightweight subscription or CSS transform).

---

## 4. Three.js & Rendering Pipeline

### Viewport Configuration
- **Renderer:** `THREE.WebGLRenderer` with `antialias: true`, `preserveDrawingBuffer: false` (for normal interactive viewport), ACESFilmic tone mapping (`THREE.ACESFilmicToneMapping`), `SRGBColorSpace`, and soft PCF shadows (`THREE.PCFSoftShadowMap`).
- **Scene Hierarchy:**
  - `CameraRig`: PerspectiveCamera + `OrbitControls` (interactive) or animated camera target/position override during timeline playback/export.
  - `LightingRig`: Environment IBL (`PMREMGenerator` / Drei `<Environment>`) + configurable Key, Fill, and Rim directional/spot lights + subtle contact/floor shadow catcher.
  - `BackgroundRig`: Mode-switched backdrop:
    - Solid color / CSS-matched or fullscreen shader quad (Linear, Radial, Mesh gradient, Aurora GLSL shader, Spotlight, Horizon).
    - Custom 2D background image with scale/position/rotation.
    - Equirectangular HDRI backdrop (`scene.background` + `scene.environment`).
  - `DeviceRig`: Normalized `iPhone 17 Pro` GLB hierarchy:
    - `FrameMesh` (titanium/aluminum PBR: color, metalness, roughness)
    - `FrontGlassMesh` (physical transmission/clearcoat reflection layer)
    - `CameraModuleMesh` & `LensesMesh` (anisotropic/clearcoat dark glass optics)
    - `ScreenMesh` (dedicated flat/rounded-corner display geometry with clean `[0..1]` UV mapping receiving the active screenshot or video texture)

---

## 5. Media Import System

- **Images (PNG, JPG, JPEG, WebP):** Loaded securely from `orbit-media://` into `THREE.Texture` (`SRGBColorSpace`, mipmaps + anisotropic filtering set to `renderer.capabilities.getMaxAnisotropy()`).
- **Aspect Ratio & Framing:** Instead of distorting the screen UVs, a shader/texture matrix (`texture.repeat`, `texture.offset`, `texture.center`) or custom screen material uniform handles `Cover`, `Contain`, `Stretch`, plus user X/Y offset, zoom, and background fill color for transparent PNGs.
- **Videos (MP4, MOV):** HTML5 `<video>` element sourced via `orbit-media://` (with range request support in the custom protocol so seeking/scrubbing works instantaneously). Wrapped in `THREE.VideoTexture`.
  - **Codec Note:** Chromium/Electron supports H.264/MP4 natively in standard builds? *Important verification needed in Milestone 5:* Electron's stock Chromium binary excludes proprietary H.264/AAC codecs in some builds unless OpenH264/FFmpeg is configured, or videos can be transcoded/remuxed to WebM/VP9 or played via local FFmpeg-assisted preview cache. We will test MP4/MOV playback directly inside Electron in Milestone 5 and document the exact strategy in `docs/DECISIONS.md`.

---

## 6. Animation Architecture

- **Data Model:** Each animatable property (e.g., `device.position.x`, `device.rotation.y`, `camera.fov`, `lighting.keyIntensity`, `background.rotation`) is represented as a track containing sorted keyframes `{ id, time, value, easing }`.
- **Easing Engine:** Supports Linear, Ease In/Out/InOut (Cubic, Quart, Expo), and custom cubic-bezier control points (`x1, y1, x2, y2`), plus GSAP integration for preset motion curves or camera transitions.
- **Deterministic Evaluation (`evaluateSceneAtTime(time)`):** Given any timestamp `t`, the evaluator computes every tracked property cleanly without relying on delta-time accumulation. This guarantees identical output across interactive scrubbing, real-time playback, and offline 4K video export.
- **Video Synchronization:** When a screen video is active, `videoTime = clamp(timelineTime - media.startOffset, 0, videoDuration)` (with optional loop modulo).

---

## 7. High-Resolution Image & Video Export Pipeline

**Core Rule:** Exports never screenshot the DOM or upscale the viewport canvas.

### Still Image Export (Milestone 9)
1. Compute target pixel dimensions from Resolution (`1080p`, `2K`, `4K`) and Aspect Ratio (`16:9`, `9:16`, `1:1`, `4:5`).
2. Create an offscreen `THREE.WebGLRenderTarget` with MSAA (`samples: 4` in WebGL2) at exact target dimensions (`HalfFloatType` -> tone-mapped output pass, or direct sRGB render target).
3. Update the scene camera aspect ratio to match the export aspect ratio without disturbing the user's visible viewport.
4. For **Transparent PNG**, temporarily disable opaque background rendering (`renderer.setClearColor(0x000000, 0)` and hide backdrop mesh while retaining environment reflections and optional shadow catcher).
5. Render the frame, read pixels (`readRenderTargetPixels`), flip Y, encode PNG/JPG (via offscreen `<canvas>` / `OffscreenCanvas` or main-process sharp/PNG encoder), and write to the user-selected file path via IPC.
6. Dispose temporary render targets immediately.

### Frame-Based Video Export (Milestone 10)
1. User chooses Resolution, FPS (`24`, `30`, `60`), Aspect Ratio, and output `.mp4` path.
2. Main process spawns FFmpeg listening on `stdin` (raw RGBA frame pipe: `-f rawvideo -pix_fmt rgba -s WxH -r FPS -i - -c:v libx264 -pix_fmt yuv420p -crf 16 -preset slow ...`).
3. For each frame `i = 0 .. totalFrames - 1`:
   - `t = i / fps`
   - Evaluate animation state at `t`.
   - If a screen video is present, seek the `<video>` element to `videoTime(t)` and await the `seeked` event + `videoTexture.needsUpdate = true` (or decode frame via WebCodecs/FFmpeg frame extraction for rock-solid determinism).
   - Render exact `W x H` frame to offscreen `WebGLRenderTarget`.
   - Send frame buffer over IPC (chunked/binary `Uint8Array`) to FFmpeg `stdin`.
   - Report progress & ETA; allow user cancellation with clean process teardown.
4. Close FFmpeg `stdin`, wait for exit code `0`, and verify output file exists.

---

## 8. Portable Project Format (`.mockup`)

A `.mockup` file is a **ZIP archive** (created via `jszip` or `archiver` in the main process) with a versioned manifest:

```text
my-showcase.mockup (ZIP)
├── manifest.json          # Schema version, project metadata, scene state, keyframes, export presets
├── assets/
│   ├── screen-media.png   # Bundled copy of imported screenshot or video
│   └── custom-bg.hdr      # Optional bundled background image / HDRI
└── thumbnail.png          # Preview thumbnail for Recent Projects list
```

### Autosave & Recovery
- While a project is open, dirty changes trigger a debounced autosave (e.g., every 30 seconds) into `%APPDATA%/ORBIT/autosave/<projectId>/`.
- On startup, if an unclosed autosave exists newer than the last manual save, ORBIT prompts the user to restore it.
