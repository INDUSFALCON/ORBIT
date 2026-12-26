# Architectural & Product Decisions — ORBIT

This log records key technical and product decisions, alternatives considered, and rationale.

---

## DEC-001: Fixed Core Stack (Electron + React + Vite + R3F + Zustand)
- **Status:** Confirmed (Project Mandate)
- **Decision:** Build ORBIT as a desktop application using Electron, React, TypeScript, Vite, Tailwind CSS, Three.js, React Three Fiber, Drei, Zustand, and `electron-builder`.
- **Rationale:** Combines native Windows filesystem/process access (FFmpeg, `.mockup` archive I/O, native file dialogs) with hardware-accelerated WebGL 2.0 3D rendering and a responsive modern UI toolkit—all 100% free and open source.

## DEC-002: Strict Electron Security Boundary
- **Status:** Confirmed
- **Decision:** Enforce `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, typed `contextBridge` preload APIs, validated IPC handlers, and a scoped `orbit-media://` custom protocol instead of exposing `fs` or `file://` directly to the renderer.
- **Rationale:** Prevents arbitrary filesystem access from renderer code and establishes production-grade desktop security from Milestone 1.

## DEC-003: Offscreen `WebGLRenderTarget` Export Pipeline (No DOM Screenshots)
- **Status:** Planned (Milestones 9–10)
- **Decision:** Render still images and animation frames into dedicated high-resolution `WebGLRenderTarget` instances (up to 4K) rather than capturing the visible viewport canvas.
- **Rationale:** Ensures deterministic aspect ratios (16:9, 9:16, 1:1, 4:5), crisp 4K output independent of the user's window size, and clean alpha transparency for transparent PNG exports.

## DEC-004: Deterministic Timestamp-Based Animation Evaluation
- **Status:** Planned (Milestone 8)
- **Decision:** Evaluate all animated scene properties purely as a function `evaluateSceneAtTime(t)` rather than imperative frame-delta integration.
- **Rationale:** Guarantees frame-accurate scrubbing, rewind, and offline video export at any frame rate (24/30/60 FPS) without drift.

## DEC-005: Portable `.mockup` ZIP Archive Format
- **Status:** Planned (Milestone 11)
- **Decision:** Store `.mockup` projects as ZIP containers holding `manifest.json`, bundled user media copies, and a preview thumbnail.
- **Rationale:** Prevents broken file paths when users move project files or share them across machines.

## DEC-006: Third-Party 3D Asset Verification Gate
- **Status:** Active Policy
- **Decision:** No third-party 3D model, HDRI, or font may be committed to the public GitHub repository or bundled in builds until its license, attribution, modification, and redistribution rights are verified and recorded in `docs/ASSET_LICENSES.md`.
- **Rationale:** Protects the public repository and future distribution from licensing violations.

## DEC-007: Bundled Free Static FFmpeg Binary (`ffmpeg-static`)
- **Status:** Confirmed (Milestone 10)
- **Decision:** Use `ffmpeg-static` (`6.1.1-essentials_build`, GPL-3.0-or-later) with automatic fallback to system `ffmpeg` on `PATH`, unpacked outside `app.asar` in packaged builds.
- **Rationale:** Ensures offline out-of-the-box MP4 encoding on Windows without forcing users to manually configure `PATH`, using 100% free open-source software (with GPLv3 attribution/compliance noted for binary distribution).
