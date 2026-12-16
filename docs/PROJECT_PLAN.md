# Project Plan & Roadmap — ORBIT — 3D Mockup Studio

## 1. Vision & Scope

ORBIT is a standalone, offline-capable Windows 10/11 desktop studio enabling UI/UX designers to build photorealistic 3D iPhone 17 Pro mockups, lighting setups, and keyframed animations, exporting crisp high-resolution stills and frame-accurate MP4 videos.

---

## 2. Milestones & Dependencies

| Milestone | Title | Key Deliverables | Hard Dependencies |
|---|---|---|---|
| **0** | Project Initialization | Environment audit, Git/GitHub inspection, `.gitignore`, full documentation & architecture blueprint | Node.js, npm, Git |
| **1** | Desktop Application Foundation | Electron + Vite + React + TypeScript + Tailwind shell, secure `contextBridge` preload, typed IPC, dark studio layout skeleton (with disabled/planned states for future tools) | Milestone 0 |
| **2** | 3D Viewport | Three.js + React Three Fiber + Drei canvas, `OrbitControls`, camera presets (Front/Back/Side/Angled/Reset), staging lighting, reference proxy mesh | Milestone 1 |
| **3** | iPhone 17 Pro Model | Legal/license audit of candidates, Blender prep (normalized scale, separated screen mesh & UV, PBR materials), GLB import & device transform controls | Milestone 2, Blender (local) |
| **4** | Screenshot Importer | Secure native file picker + IPC media loading (PNG/JPG/JPEG/WebP), UV aspect fitting, crop/position/scale controls, attachment verified across transforms | Milestone 3 |
| **5** | Video Importer | MP4/MOV import via secure media protocol, `THREE.VideoTexture`, play/pause/scrub/loop controls, aspect ratio handling | Milestone 4 |
| **6** | Lighting and Materials | 8 lighting presets (Studio, Interior, City, Courtyard, Forest, Sunrise, Sunset, Night), key/fill/rim lights, shadows, exposure, frame/glass/lens/screen material studio | Milestone 3 (HDRIs/env maps verified) |
| **7** | Background Studio | Solid, linear/radial/mesh gradients, aurora, spotlight, horizon shaders/backdrops, custom images, HDRI backgrounds with transform controls | Milestone 6 |
| **8** | Animation Timeline | Multi-track keyframe store, cubic-bezier/GSAP-compatible easing evaluator, scrubbing, device/camera/light/background tracks, synchronized screen video playback | Milestones 5, 6, 7 |
| **9** | High-Resolution Image Export | Dedicated offscreen `WebGLRenderTarget` renderer (1080p, 2K, 4K; 16:9, 9:16, 1:1, 4:5), PNG/JPG/Transparent PNG, native save dialog | Milestone 8 |
| **10** | Video Export | Deterministic frame-stepping renderer (`seek -> wait video/texture -> render frame -> encode`), FFmpeg stdin/pipe or temp-frame encoding to MP4 (24/30/60 FPS, up to 4K) | Milestone 9, FFmpeg |
| **11** | Project Management | Portable `.mockup` project format (JSON manifest + bundled/copied media inside zip archive), Save/Save As/Open, Recent Projects, Autosave & crash recovery | Milestone 10 |
| **12** | Optimization and Distribution | Performance profiling, memory/texture disposal audit, bug fixes, `electron-builder` Windows NSIS installer, clean-machine offline verification | Milestone 11 |

---

## 3. Feature Prioritization

- **P0 (Core Foundation):** Electron security boundary, responsive 3D viewport, verified iPhone 17 Pro GLB, screenshot mapping, high-res image export.
- **P1 (Studio Craft):** Lighting & Materials Studio, Background Studio (including custom shaders like Aurora/Mesh/Spotlight/Horizon), Video Importer.
- **P2 (Motion & Delivery):** Keyframe Animation Timeline, deterministic FFmpeg Video Export, `.mockup` project packaging & autosave.
- **P3 (Distribution):** Installer packaging, offline QA, release documentation.
