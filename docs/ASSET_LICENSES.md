# Third-Party Asset Licenses Ledger — ORBIT

> **Policy:** No third-party 3D model, texture, HDRI, font, or media asset may be committed to this public repository or bundled into builds until its license, attribution requirements, modification rights, and redistribution rights have been verified and approved.

---

## 1. Candidate 3D Models (iPhone 17 Pro) — Pending Audit (Milestone 3)

| Asset Name | Creator | Source URL | License | Attribution Required? | Modification Allowed? | Redistribution / App Bundling Allowed? | Approval Status | Notes |
|---|---|---|---|---|---|---|---|---|
| iPhone 17 Pro (Candidate 1) | Ranguel | https://sketchfab.com/3d-models/iphone-17-pro-4541aa8a28324b33a2baaf81d263aaec | **CC BY 4.0** (verified via Sketchfab API `by`) | **Yes** (credit Ranguel + link to CC BY 4.0 + note changes) | **Yes** | **Yes** (with attribution) | **License Verified (Not Yet Downloaded)** | 30,348 verts / 51,235 faces, `isDownloadable: true`; requires Sketchfab login to download GLB/source |
| iPhone 17 Pro (Candidate 2) | PikkmeStudios (`stockpikkme`) | https://sketchfab.com/3d-models/iphone-17-pro-167a66e5613d4566921cfc29b3fc9198 | **CC BY 4.0** (verified via Sketchfab API `by`) | **Yes** (credit PikkmeStudios / stockpikkme + link to CC BY 4.0 + note changes) | **Yes** | **Yes** (with attribution) | **License Verified (Not Yet Downloaded)** | 36,074 verts / 69,272 faces, `isDownloadable: true`; requires Sketchfab login to download GLB/source |
| iPhone 17 Pro (Candidate 3) | *Unverified* | https://www.cgtrader.com/free-3d-models/electronics/phone/iphone-17-pro-3d-model | CGTrader Royalty-Free (typical for free CGTrader models) | Check listing | Usually Yes (for incorporated use) | **Restricted** (raw 3D files cannot be freely redistributed in public repos) | **Not Recommended for Public Repo** | Incompatible with committing raw GLB/source into a public GitHub repo |

---

## 2. Environment HDRIs & Presets — Pending Audit (Milestones 6–7)

*None bundled. Lighting IBL uses procedural Three.js/Drei `<Lightformer>` environments and backdrops use custom GLSL shaders.*

## 3. Bundled Open-Source Binaries

| Dependency | Version | Source | License | Notes |
|---|---|---|---|---|
| `ffmpeg-static` | 5.3.0 (FFmpeg 6.1.1) | https://github.com/eugeneware/ffmpeg-static | GPL-3.0-or-later | Unpacked via `asarUnpack` for offline MP4 video export; falls back to system `ffmpeg` if available |

---

## 3. Trademark & Design Rights Notice

- Third-party 3D model licenses (e.g., CC-BY, CC0, Royalty-Free) cover only the creator's 3D mesh/texture copyright.
- "Apple" and "iPhone" are registered trademarks of Apple Inc. ORBIT does not represent any bundled or user-imported model as an official Apple asset.
