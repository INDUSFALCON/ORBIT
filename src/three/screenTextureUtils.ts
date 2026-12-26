import * as THREE from 'three';
import type { MediaFitMode } from '@/types/media';

const SCREEN_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SCREEN_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform vec2 uScale;
  uniform vec2 uOffset;
  uniform vec3 uBgColor;
  uniform float uBrightness;
  uniform float uFlipX;
  uniform float uFlipY;
  uniform float uRotate90;
  varying vec2 vUv;

  void main() {
    if (uHasMap < 0.5) {
      gl_FragColor = vec4(uBgColor, 1.0);
      #include <colorspace_fragment>
      return;
    }

    vec2 baseUv = vUv;
    if (uRotate90 > 0.5) {
      baseUv = vec2(baseUv.y, 1.0 - baseUv.x);
    }
    if (uFlipX > 0.5) {
      baseUv.x = 1.0 - baseUv.x;
    }
    if (uFlipY > 0.5) {
      baseUv.y = 1.0 - baseUv.y;
    }

    vec2 centered = baseUv - 0.5;
    vec2 sampleUv = (centered / uScale) + 0.5 - uOffset;

    if (
      sampleUv.x < 0.0 || sampleUv.x > 1.0 ||
      sampleUv.y < 0.0 || sampleUv.y > 1.0
    ) {
      gl_FragColor = vec4(uBgColor * uBrightness, 1.0);
      #include <colorspace_fragment>
      return;
    }

    vec4 texel = texture2D(uMap, sampleUv);
    vec3 composited = mix(uBgColor, texel.rgb, texel.a);
    gl_FragColor = vec4(composited * uBrightness, 1.0);
    #include <colorspace_fragment>
  }
`;

export function computeMediaUvScale(
  screenAspect: number,
  mediaAspect: number,
  fitMode: MediaFitMode,
  userScale: number,
): [number, number] {
  const safeMediaAspect = Math.max(mediaAspect, 0.01);
  const safeScreenAspect = Math.max(screenAspect, 0.01);

  let sx = 1;
  let sy = 1;

  if (fitMode === 'cover') {
    if (safeMediaAspect > safeScreenAspect) {
      sx = safeMediaAspect / safeScreenAspect;
    } else {
      sy = safeScreenAspect / safeMediaAspect;
    }
  } else if (fitMode === 'contain') {
    if (safeMediaAspect > safeScreenAspect) {
      sy = safeScreenAspect / safeMediaAspect;
    } else {
      sx = safeMediaAspect / safeScreenAspect;
    }
  }

  return [sx * userScale, sy * userScale];
}

export function createScreenShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: null },
      uHasMap: { value: 0 },
      uScale: { value: new THREE.Vector2(1, 1) },
      uOffset: { value: new THREE.Vector2(0, 0) },
      uBgColor: { value: new THREE.Color('#090910') },
      uBrightness: { value: 1.0 },
      uFlipX: { value: 0.0 },
      uFlipY: { value: 0.0 },
      uRotate90: { value: 0.0 },
    },
    vertexShader: SCREEN_VERTEX_SHADER,
    fragmentShader: SCREEN_FRAGMENT_SHADER,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    toneMapped: false,
  });
}

export function createSampleScreenDataUrl(): string {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1950;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Deep dark UI showcase gradient
  const grad = ctx.createLinearGradient(0, 0, 900, 1950);
  grad.addColorStop(0, '#120f24');
  grad.addColorStop(0.55, '#191433');
  grad.addColorStop(1, '#0b0b12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 1950);

  // Accent radial glow
  const glow = ctx.createRadialGradient(450, 520, 40, 450, 520, 520);
  glow.addColorStop(0, 'rgba(139, 92, 246, 0.35)');
  glow.addColorStop(1, 'rgba(139, 92, 246, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 900, 1950);

  // Status bar time
  ctx.fillStyle = '#f4f4fa';
  ctx.font = '600 36px system-ui, sans-serif';
  ctx.fillText('9:41', 84, 96);

  // Header & KPI card
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(64, 210, 772, 340, 40);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#a78bfa';
  ctx.font = '600 28px system-ui, sans-serif';
  ctx.fillText('ORBIT STUDIO · LIVE PREVIEW', 112, 286);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 84px system-ui, sans-serif';
  ctx.fillText('$12,480.00', 112, 404);

  ctx.fillStyle = '#9ca3af';
  ctx.font = '400 28px system-ui, sans-serif';
  ctx.fillText('Sample UI Mockup · Ready for your screenshot', 112, 476);

  // Secondary cards
  for (let i = 0; i < 3; i++) {
    const y = 600 + i * 230;
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.beginPath();
    ctx.roundRect(64, y, 772, 190, 32);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = i === 0 ? '#8b5cf6' : i === 1 ? '#10b981' : '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(108, y + 48, 92, 92, 24);
    ctx.fill();

    ctx.fillStyle = '#f3f4f6';
    ctx.font = '600 32px system-ui, sans-serif';
    ctx.fillText(
      i === 0 ? 'Real-Time 3D Reflections' : i === 1 ? '4K Offscreen Render' : 'Keyframe Timeline',
      232,
      y + 92,
    );

    ctx.fillStyle = '#9ca3af';
    ctx.font = '400 25px system-ui, sans-serif';
    ctx.fillText('Import PNG, JPG, WebP, MP4, or MOV in Media', 232, y + 136);
  }

  return canvas.toDataURL('image/png');
}
