# HANDOVER — ORBIT — 3D Mockup Studio

**Last Updated:** 2026-12-16  
**Current Milestone:** Milestone 3 Complete → Starting Milestone 4 (Screenshot Importer)

---

## 1. Current Project State

Milestone 3 is complete and verified. ORBIT provides a secure `orbit-media://` protocol, native file dialog IPC, a Blender preparation script (`scripts/blender_prepare_device.py`), a normalized GLB/GLTF loader with screen-mesh selection, and a UV-calibrated device chassis ready for screen textures. Note: neither Sketchfab CC BY 4.0 GLB has been downloaded yet (Sketchfab requires user login); users can drop a prepared `iphone-17-pro.glb` into `public/models/` or load any `.glb`/`.gltf` directly via the Device panel.

### Environment Verified
- **Workspace:** `G:\MyVibeCode\ORBIT`
- **OS:** Microsoft Windows 10 Pro (x64, Build 19045)
- **GPU:** NVIDIA GeForce RTX 2060 SUPER
- **Node.js:** `v26.13.0` / **npm:** `12.2.2` / **Git:** `2.55.0.windows.5`
- **Blender:** `D:\SteamLibrary\steamapps\common\Blender\blender.exe`
- **Missing Tools:** `ffmpeg` (not found in `PATH` or default paths; needed by Milestone 10)

---

## 2. Completed Functionality

- Environment and Git/GitHub repository inspection.
- Established `.gitignore` protecting against temporary renders, unverified models, build outputs, and secrets.
- Established complete repository documentation suite:
  - `README.md`
  - `AGENTS.md`
  - `HANDOVER.md`
  - `CHANGELOG.md`
  - `docs/PROJECT_PLAN.md`
  - `docs/ARCHITECTURE.md`
  - `docs/PROGRESS.md`
  - `docs/DECISIONS.md`
  - `docs/TESTING.md`
  - `docs/ASSET_LICENSES.md`

---

## 3. Incomplete Functionality

- Milestones 1 through 12 are pending:
  - Electron + React + TypeScript + Vite + Tailwind foundation (Milestone 1)
  - 3D Viewport (Milestone 2)
  - Verified iPhone 17 Pro model (Milestone 3)
  - Screenshot & Video importers (Milestones 4–5)
  - Lighting, Materials, Background studios (Milestones 6–7)
  - Keyframe Animation Timeline (Milestone 8)
  - Dedicated Image & FFmpeg Video Export pipelines (Milestones 9–10)
  - `.mockup` Project Persistence (Milestone 11)
  - Optimization & Windows Installer (Milestone 12)

---

## 4. Known Issues & Risks

1. **Node.js v26.13.0 Compatibility:** Node v26 is very recent; Electron/Vite/native module tooling should be verified during Milestone 1 `npm install` and build tests.
2. **Blender Missing:** Needed for Milestone 3 to inspect/adjust the iPhone 17 Pro GLB mesh (separating the display UV surface cleanly).
3. **FFmpeg Missing:** Needed for Milestone 10 video encoding (either user-installed or bundled free static binary).
4. **3D Model Licensing:** Candidate iPhone 17 Pro models must have their licenses and redistribution permissions audited before downloading or committing to this public repo.

---

## 5. Important Files

- `AGENTS.md` — Canonical rules and architecture guidelines
- `docs/ARCHITECTURE.md` — Detailed technical architecture across Electron, R3F, timeline, export, and `.mockup` format
- `docs/PROJECT_PLAN.md` — 12-milestone breakdown
- `docs/PROGRESS.md` — Live task status
- `docs/ASSET_LICENSES.md` — Candidate asset tracking

---

## 6. How to Run / Build

*Not yet applicable — `package.json` and build scripts will be created in Milestone 1.*

---

## 7. Next Recommended Task

**Await user review and approval of the Milestone 0 report**, then proceed to **Milestone 1 — Desktop Application Foundation**:
1. Commit Milestone 0 documentation to `main` (if desired by user).
2. Present the Milestone 1 technical plan (Electron + Vite + React + TypeScript + Tailwind CSS + secure preload/IPC + dark studio workspace shell).
3. Initialize `package.json`, install dependencies, configure Electron/Vite, and verify both dev mode and production build.
