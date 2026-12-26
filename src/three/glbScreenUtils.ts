import * as THREE from 'three';

const POSITIVE_PATTERN =
  /(screen|display|oled|lcd|wallpaper|ui_plane|monitor|canvas)/i;
const NEGATIVE_PATTERN =
  /(glass|protector|bezel|frame|body|chassis|camera|lens|button|back|logo|metal|titanium|speaker|port)/i;

export function getFirstMaterial(
  mat: THREE.Material | THREE.Material[],
): THREE.Material | null {
  return Array.isArray(mat) ? (mat[0] ?? null) : mat;
}

export function getMaterialName(
  mat: THREE.Material | THREE.Material[],
): string {
  const first = getFirstMaterial(mat);
  return first?.name?.trim() || 'DefaultMaterial';
}

export function getUvBounds(geom: THREE.BufferGeometry): {
  hasUv: boolean;
  uSpan: number;
  vSpan: number;
  minU: number;
  maxU: number;
  minV: number;
  maxV: number;
} {
  const uv = geom.attributes.uv;
  if (!uv || uv.count === 0) {
    return {
      hasUv: false,
      uSpan: 0,
      vSpan: 0,
      minU: 0,
      maxU: 0,
      minV: 0,
      maxV: 0,
    };
  }
  let minU = Infinity;
  let maxU = -Infinity;
  let minV = Infinity;
  let maxV = -Infinity;
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i);
    const v = uv.getY(i);
    if (u < minU) minU = u;
    if (u > maxU) maxU = u;
    if (v < minV) minV = v;
    if (v > maxV) maxV = v;
  }
  return {
    hasUv: true,
    uSpan: maxU - minU,
    vSpan: maxV - minV,
    minU,
    maxU,
    minV,
    maxV,
  };
}

export function createPlanarScreenGeometry(
  sourceGeom: THREE.BufferGeometry,
  meshMatrixInRoot: THREE.Matrix4,
): { geometry: THREE.BufferGeometry; aspect: number } {
  const geom = sourceGeom.clone();
  const pos = geom.attributes.position;
  const v = new THREE.Vector3();

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  const worldPts = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(meshMatrixInRoot);
    worldPts[i * 3] = v.x;
    worldPts[i * 3 + 1] = v.y;
    worldPts[i * 3 + 2] = v.z;
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }

  const spans = [
    { axis: 0, min: minX, span: Math.max(maxX - minX, 1e-5) },
    { axis: 1, min: minY, span: Math.max(maxY - minY, 1e-5) },
    { axis: 2, min: minZ, span: Math.max(maxZ - minZ, 1e-5) },
  ].sort((a, b) => a.span - b.span);

  const axisPair = [spans[1], spans[2]].sort((a, b) => a.axis - b.axis);
  const horiz = axisPair[0];
  const vert = axisPair[1];

  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const px = worldPts[i * 3 + horiz.axis];
    const py = worldPts[i * 3 + vert.axis];
    uvs[i * 2] = (px - horiz.min) / horiz.span;
    uvs[i * 2 + 1] = (py - vert.min) / vert.span;
  }

  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return {
    geometry: geom,
    aspect: horiz.span / vert.span,
  };
}

export function scoreScreenCandidate(
  mesh: THREE.Mesh,
  meshName: string,
  materialName: string,
  meshSize: THREE.Vector3,
): number {
  let score = 0;
  const mat = getFirstMaterial(mesh.material) as THREE.MeshStandardMaterial | null;
  const mapName = mat?.map?.name ?? '';
  const combined = `${meshName} ${materialName} ${mapName}`;

  if (POSITIVE_PATTERN.test(meshName)) score += 60;
  if (POSITIVE_PATTERN.test(materialName)) score += 55;
  if (POSITIVE_PATTERN.test(mapName)) score += 45;
  if (NEGATIVE_PATTERN.test(combined)) score -= 45;

  const dims = [meshSize.x, meshSize.y, meshSize.z].sort((a, b) => a - b);
  const thin = dims[0];
  const width = dims[1];
  const height = dims[2];

  if (height > 0.75 && thin / Math.max(width, 1e-4) < 0.08) {
    const aspect = width / height;
    if (aspect >= 0.38 && aspect <= 0.56) {
      score += 35;
    }
  }

  if (
    mat &&
    (mat.emissiveMap || (mat.emissive && mat.emissive.getHex() !== 0))
  ) {
    score += 15;
  }

  return score;
}
