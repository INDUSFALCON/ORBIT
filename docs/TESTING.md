# Testing & Verification Strategy — ORBIT

---

## 1. Testing Principles

- No milestone is complete until its code compiles without TypeScript errors, builds cleanly, and passes feature verification.
- Never claim a test passed without running it after the final edit.
- Keep verification proportional to each milestone while building toward automated unit and integration coverage.

---

## 2. Verification Layers

### Static & Build Checks (Every Milestone from Milestone 1+)
1. `npm run typecheck` (`tsc --noEmit`) — zero TypeScript errors across both `electron/` and `src/`.
2. `npm run build` — clean Vite renderer build and Electron main/preload bundle.
3. Electron startup smoke check — app window opens without console errors, uncaught exceptions, or preload failures.

### Automated Unit Tests (Introduced as pure logic grows, Milestones 4–11)
- **Target modules:**
  - Keyframe interpolation & cubic-bezier easing math (`src/utils/`, Milestone 8)
  - Screen UV aspect/fit/crop matrix math (Milestone 4)
  - IPC payload validators and path sanitization (`electron/ipc/`, Milestone 1+)
  - `.mockup` manifest serialization/migration validation (Milestone 11)
- **Planned runner:** Vitest (free, native Vite integration).

### Manual & Visual QA Procedures (Per Feature Milestone)
- **3D Viewport (M2–M3):** Verify smooth orbit/pan/zoom, camera preset transitions, reset camera, and zero WebGL context loss or shader warnings.
- **Media Importers (M4–M5):** Test Portrait/Landscape/Square images, transparent PNGs, WebP, MP4, MOV; confirm texture stays locked to the screen during 360° rotation and scale changes.
- **Lighting/Materials/Backgrounds (M6–M7):** Test all 8 lighting presets and all background modes; verify real-time updates and GPU memory stability when switching assets repeatedly.
- **Timeline & Export (M8–M10):** Compare exported 4K PNG (including transparent alpha) and 60 FPS MP4 against timeline frames to confirm aspect framing, color accuracy, and audio/video-less screen sync.
- **Packaging (M12):** Install generated `.exe` on a clean Windows environment offline and verify cold start, project save/reopen, and video export.
