import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  createPlanarScreenGeometry,
  getUvBounds,
  scoreScreenCandidate,
} from './glbScreenUtils';

describe('glbScreenUtils', () => {
  it('scores display materials higher than glass or frame meshes', () => {
    const dummyGeom = new THREE.PlaneGeometry(0.66, 1.44);
    const displayMat = new THREE.MeshStandardMaterial({ name: 'Wallpaper_Screen' });
    const glassMat = new THREE.MeshStandardMaterial({ name: 'Screen_Glass' });

    const displayMesh = new THREE.Mesh(dummyGeom, displayMat);
    const glassMesh = new THREE.Mesh(dummyGeom, glassMat);
    const size = new THREE.Vector3(0.66, 1.44, 0.002);

    const displayScore = scoreScreenCandidate(
      displayMesh,
      'Object_12',
      'Wallpaper_Screen',
      size,
    );
    const glassScore = scoreScreenCandidate(
      glassMesh,
      'Object_13',
      'Screen_Glass',
      size,
    );

    expect(displayScore).toBeGreaterThan(glassScore);
    expect(displayScore).toBeGreaterThan(60);

    dummyGeom.dispose();
    displayMat.dispose();
    glassMat.dispose();
  });

  it('normalizes atlas-packed UVs onto full [0..1] planar bounds', () => {
    const geom = new THREE.PlaneGeometry(0.66, 1.44);
    // Simulate atlas-packed UV sub-region [0.1..0.3]
    const uv = geom.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, 0.1 + uv.getX(i) * 0.2, 0.2 + uv.getY(i) * 0.3);
    }

    const packedBounds = getUvBounds(geom);
    expect(packedBounds.uSpan).toBeCloseTo(0.2, 4);

    const { geometry: normalized, aspect } = createPlanarScreenGeometry(
      geom,
      new THREE.Matrix4(),
    );
    const normBounds = getUvBounds(normalized);

    expect(normBounds.minU).toBeCloseTo(0, 4);
    expect(normBounds.maxU).toBeCloseTo(1, 4);
    expect(normBounds.minV).toBeCloseTo(0, 4);
    expect(normBounds.maxV).toBeCloseTo(1, 4);
    expect(aspect).toBeCloseTo(0.66 / 1.44, 3);

    geom.dispose();
    normalized.dispose();
  });
});
