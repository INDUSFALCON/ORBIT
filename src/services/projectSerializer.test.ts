import { describe, expect, it } from 'vitest';
import {
  applyProjectManifest,
  buildProjectManifest,
  resetAllStudioStoresForNewProject,
} from './projectSerializer';
import { useAppStore } from '@/stores/useAppStore';
import { useLightingStore } from '@/stores/useLightingStore';
import { useTimelineStore } from '@/stores/useTimelineStore';
import { useViewportStore } from '@/stores/useViewportStore';
import { PROJECT_SCHEMA_VERSION } from '@/types/project';

describe('projectSerializer', () => {
  it('captures and restores studio state deterministically', () => {
    resetAllStudioStoresForNewProject();
    useAppStore.getState().setProjectName('Flagship Launch');
    useViewportStore.getState().setDeviceRotationDeg(1, 35);
    useLightingStore.getState().applyPreset('night');
    useTimelineStore
      .getState()
      .addOrUpdateKeyframe('device.rotY', 2.5, 180, 'expoOut');

    const { manifest } = buildProjectManifest('proj_test_01');
    expect(manifest.schemaVersion).toBe(PROJECT_SCHEMA_VERSION);
    expect(manifest.name).toBe('Flagship Launch');
    expect(manifest.lighting.preset).toBe('night');
    expect(manifest.timeline.tracks['device.rotY']?.[0].value).toBe(180);

    // Reset and re-apply manifest
    resetAllStudioStoresForNewProject();
    expect(useAppStore.getState().projectName).toBe('Untitled Mockup');

    applyProjectManifest(manifest, {});
    expect(useAppStore.getState().projectName).toBe('Flagship Launch');
    expect(useViewportStore.getState().deviceTransform.rotationDeg[1]).toBe(35);
    expect(useLightingStore.getState().preset).toBe('night');
    expect(
      useTimelineStore.getState().tracks['device.rotY']?.[0].easing,
    ).toBe('expoOut');
  });
});
