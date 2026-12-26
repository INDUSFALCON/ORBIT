# ORBIT — 3D Mockup Studio

**ORBIT** is a standalone Windows desktop application for creating realistic 3D iPhone mockups, product renders, and animated UI presentations—without requiring expertise in Blender or traditional 3D DCC software.

> **Project Status:** Milestones 0–12 Complete (`v0.1.0` build & Windows NSIS installer verified). Note: bundled iPhone 17 Pro GLB uses the built-in UV-calibrated chassis until a user-downloaded CC BY 4.0 Sketchfab model is placed in `public/models/iphone-17-pro.glb` or imported via the Device panel.

---

## Overview

ORBIT lets UI/UX designers, product teams, and multimedia creators import mobile app screenshots or screen recordings, map them onto a physically accurate 3D iPhone 17 Pro, customize studio lighting, materials, and backgrounds, keyframe smooth camera and device animations, and export crisp high-resolution stills or frame-accurate videos.

### Planned Capabilities

- **Interactive 3D Device Viewer**: Orbit, pan, zoom, camera presets (front, back, side, angled), and full device transform controls.
- **iPhone 17 Pro Asset**: Physically realistic materials (frame, glass, camera lenses, buttons) built around a verified, legally redistributable 3D model.
- **Screenshot Importer**: PNG, JPG, JPEG, and WebP textures mapped to the 3D display surface with aspect ratio handling, fitting, cropping, positioning, and scaling.
- **Video Importer**: MP4 and MOV screen recordings rendered as synchronized 3D screen textures with scrubbing and looping.
- **Lighting Studio**: 8 environment presets (Studio, Interior, City, Courtyard, Forest, Sunrise, Sunset, Night) plus key/fill/rim light, intensity, rotation, color, exposure, and shadow controls.
- **Background Studio**: Solid colors, linear/radial/mesh gradients, aurora, spotlight, horizon, custom images, and HDRI environments.
- **Materials Studio**: Real-time customization of frame finish/roughness/metalness, glass reflections, screen brightness, and lens appearance.
- **Animation Timeline**: Multi-track keyframe timeline controlling device transforms, camera motion, lighting, background, and synchronized screen video playback with easing curves.
- **High-Resolution Image Export**: Dedicated offscreen/render-target pipeline for PNG, JPG, and transparent PNG at 1080p, 2K, and 4K across 16:9, 9:16, 1:1, and 4:5 aspect ratios.
- **Frame-Based Video Export**: Deterministic frame-by-frame rendering encoded to MP4 (24/30/60 FPS, up to 4K) via FFmpeg.
- **Portable Projects (`.mockup`)**: Self-contained project save/open, recent projects, and autosave recovery.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Desktop Shell | Electron (Context Isolation enabled, Node integration disabled) |
| Frontend UI | React, TypeScript, Vite |
| Styling & Icons | Tailwind CSS, Lucide Icons |
| 3D Engine | Three.js, React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei`) |
| State Management | Zustand |
| Animation | GSAP, Three.js animation system, custom keyframe evaluator |
| 3D Asset Prep | Blender (offline asset preparation pipeline) |
| Video Encoding | FFmpeg (frame-sequence to MP4 pipeline) |
| Packaging | electron-builder (Windows 10/11 64-bit installer) |

---

## System Requirements

### Development Environment
- **OS:** Windows 10 or Windows 11 (64-bit)
- **Node.js:** LTS (currently verified on Node.js `v26.13.0` / npm `12.2.2`)
- **Git:** Git for Windows
- **Blender:** Required starting Milestone 3 for inspecting/normalizing 3D models
- **FFmpeg:** Required starting Milestone 10 for video encoding (or bundled free static build)

### Target Runtime
- Windows 10 / Windows 11 (64-bit)
- Hardware-accelerated GPU supporting WebGL 2.0

---

## Installation & Commands

```bash
# Install dependencies
npm install

# Run Electron + Vite development environment
npm run dev

# Run Vitest unit tests
npm test

# Type-check TypeScript (renderer + Electron main)
npm run typecheck

# Build production renderer and main bundles
npm run build

# Package Windows NSIS installer into release/
npm run dist
```

---

## Documentation Index

- [`AGENTS.md`](AGENTS.md) — Canonical engineering rules and architecture guide for all developers and AI agents
- [`HANDOVER.md`](HANDOVER.md) — Current project status, completed work, known gaps, and next steps
- [`CHANGELOG.md`](CHANGELOG.md) — Versioned change history
- [`docs/PROJECT_PLAN.md`](docs/PROJECT_PLAN.md) — Full 12-milestone roadmap and dependencies
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — System, Electron IPC, 3D rendering, export, and `.mockup` format design
- [`docs/PROGRESS.md`](docs/PROGRESS.md) — Detailed task tracker
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — Technical and product decision log
- [`docs/TESTING.md`](docs/TESTING.md) — Testing strategy, manual checklists, and verification rules
- [`docs/ASSET_LICENSES.md`](docs/ASSET_LICENSES.md) — Third-party 3D model, HDRI, and library license ledger

---

## License

Source code licensing has not yet been selected pending final distribution plans. Third-party assets and libraries retain their respective open-source or creator licenses as tracked in [`docs/ASSET_LICENSES.md`](docs/ASSET_LICENSES.md).
