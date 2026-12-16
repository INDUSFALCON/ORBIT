# AGENTS.md — Canonical Engineering Instructions for ORBIT

This document is the tool-agnostic source of truth for any human developer or AI coding agent (Codex, DeepSeek, Antigravity, Claude, Cursor, etc.) working on **ORBIT — 3D Mockup Studio**.

Do not rely on conversation history from any specific AI tool. Read this file alongside [`HANDOVER.md`](HANDOVER.md) and [`docs/PROGRESS.md`](docs/PROGRESS.md) before making changes.

---

## 1. Project Identity & Scope

- **Product Name:** ORBIT — 3D Mockup Studio
- **Type:** Standalone Windows 10/11 (64-bit) desktop application
- **Primary Purpose:** Create realistic 3D iPhone mockups, product renders, and animated UI presentations
- **Initial Target Device:** iPhone 17 Pro
- **Repository:** `https://github.com/INDUSFALCON/ORBIT` (Public)
- **Local Path:** `G:\MyVibeCode\ORBIT`
- **Budget Policy:** **100% free and open-source tools/libraries only.** No paid APIs, paid SDKs, paid plugins, commercial licenses, or paid cloud services.

---

## 2. Fixed Technology Stack

Do not replace core technologies without documenting the technical justification in `docs/DECISIONS.md` and getting user approval.

- **Desktop Shell:** Electron
- **UI Framework:** React + TypeScript + Vite
- **Styling & Icons:** Tailwind CSS + Lucide icons (`lucide-react`)
- **3D Rendering:** Three.js + React Three Fiber + Drei
- **State Management:** Zustand
- **Animation:** GSAP + Three.js + custom deterministic keyframe evaluator
- **3D Asset Preparation:** Blender
- **Video Processing:** FFmpeg
- **Packaging:** `electron-builder`

---

## 3. Electron Security Rules (Mandatory)

Every Electron change must satisfy all of the following:
1. `contextIsolation: true` in every `BrowserWindow`.
2. `nodeIntegration: false` in every `BrowserWindow`.
3. `sandbox: true` wherever compatible with preload requirements.
4. No unrestricted `fs`, `path`, or `child_process` exposure to the renderer.
5. Expose only a minimal, typed API via `contextBridge` in `electron/preload.ts`.
6. Validate all IPC payloads in the main process (type, path bounds, allowed file extensions, size limits) before executing file I/O or spawning FFmpeg.
7. Never load remote arbitrary URLs in the production application window; load only local bundled assets or sanitized local media via custom protocol / secure IPC.

---

## 4. Repository Structure

```text
ORBIT/
├── electron/                 # Electron main process, preload bridge, IPC handlers, native services
│   ├── main.ts
│   ├── preload.ts
│   ├── ipc/
│   └── services/
├── src/                      # React + TypeScript renderer application
│   ├── app/                  # Root app shell, providers, error boundaries
│   ├── components/           # Shared UI components (layout, controls, common)
│   ├── features/             # Domain modules (viewport, device, media, lighting, background, materials, animation, export, projects)
│   ├── three/                # Three.js / R3F scene components, shaders, renderers
│   ├── stores/               # Zustand state stores
│   ├── hooks/                # Reusable React hooks
│   ├── services/             # Renderer-side service wrappers (IPC client, media helpers)
│   ├── types/                # Shared TypeScript interfaces & IPC contracts
│   ├── utils/                # Pure utilities (math, easing, formatting)
│   └── styles/               # Global CSS and Tailwind configuration
├── public/                   # Bundled static assets (verified models, environments, presets)
│   ├── models/
│   ├── environments/
│   └── presets/
├── resources/                # App icons, installer assets, branding
├── docs/                     # Architecture, plans, progress, decisions, testing, asset licenses
├── README.md
├── AGENTS.md
├── HANDOVER.md
├── CHANGELOG.md
├── .gitignore
└── package.json
```

Only create folders/files when actively implementing the corresponding milestone—avoid empty placeholder directories.

---

## 5. Development Rules

1. **Plan Before Coding:** For every milestone, explain purpose, affected files, technical approach, dependencies, risks, and test plan before editing code.
2. **Incremental Milestones:** Follow Milestones 0 through 12 in order. Do not skip ahead or implement everything at once.
3. **Never Fake Functionality:** Every visible control must work. Unimplemented features must be clearly marked as planned/disabled or omitted until their milestone.
4. **Verify After Changes:** Run TypeScript checks (`tsc --noEmit`), build checks, and manual/automated feature verification after meaningful changes.
5. **Modular & Performant Code:**
   - Avoid putting large logic blocks into single components.
   - Keep high-frequency 3D animation updates out of React component re-renders (mutate Three.js refs or use transient Zustand subscriptions in `useFrame`).
   - Properly dispose Three.js geometries, materials, textures, and `WebGLRenderTarget` instances on replacement/unmount.
6. **Third-Party Assets & Licensing:**
   - Never commit unverified third-party 3D models, HDRIs, or fonts to this public repository.
   - Verify license, modification rights, attribution, and redistribution rights in `docs/ASSET_LICENSES.md` before bundling any asset.
   - Treat Apple trademarks/design rights separately from a 3D creator's license; do not claim unofficial models are official Apple assets.
7. **Environment Assumptions:** Inspect installed tools (`node`, `git`, `blender`, `ffmpeg`) before using them. Document missing prerequisites clearly.

---

## 6. Git & Version Control Rules

- Keep the `main` branch stable and buildable.
- Commit meaningful milestones with clear, descriptive messages (e.g., `milestone-1: initialize electron react vite typescript shell`).
- **Never commit:** `node_modules/`, build artifacts (`dist/`, `release/`), temporary renders, private user media, secrets/keys, or unverified third-party assets.
- **Never** run destructive Git commands (`git push --force`, `git reset --hard` on shared history) without explicit user permission.

---

## 7. Documentation Maintenance Protocol

At the end of every substantial task or milestone, update:
1. `docs/PROGRESS.md` (task status, current milestone, known issues)
2. `HANDOVER.md` (current state, completed/incomplete work, next recommended task)
3. `CHANGELOG.md` (notable changes)
4. `docs/DECISIONS.md` and `docs/ARCHITECTURE.md` (whenever architectural or library choices are made/changed)
5. `docs/ASSET_LICENSES.md` (whenever an external asset or dependency with special license requirements is evaluated or added)
