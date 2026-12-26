import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { useBackgroundStore } from '@/stores/useBackgroundStore';
import type { BackgroundType } from '@/types/background';

const BG_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

const BG_FRAGMENT_SHADER = /* glsl */ `
  uniform int uMode;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform float uAngle;
  uniform float uScale;
  uniform vec2 uOffset;
  uniform float uDarken;
  uniform vec2 uResolution;
  uniform sampler2D uImageMap;
  uniform float uHasImage;
  uniform float uImageAspect;
  varying vec2 vUv;

  vec2 rotate2d(vec2 p, float a) {
    float c = cos(a);
    float s = sin(a);
    return vec2(p.x * c - p.y * s, p.x * s + p.y * c);
  }

  void main() {
    float viewAspect = max(uResolution.x / max(uResolution.y, 1.0), 0.1);
    vec2 centered = (vUv - 0.5) * vec2(viewAspect, 1.0);
    vec2 p = rotate2d(centered - uOffset, uAngle) / max(uScale, 0.15);

    vec3 col = uColorC;

    if (uMode == 0) {
      // Solid
      col = uColorA;
    } else if (uMode == 1) {
      // Linear gradient
      float t = clamp(p.y + 0.5, 0.0, 1.0);
      vec3 mid = mix(uColorA, uColorB, smoothstep(0.0, 0.65, t));
      col = mix(mid, uColorC, smoothstep(0.45, 1.0, t));
    } else if (uMode == 2) {
      // Radial gradient
      float d = length(p) * 1.15;
      col = mix(uColorB, uColorA, smoothstep(0.0, 0.55, d));
      col = mix(col, uColorC, smoothstep(0.45, 1.1, d));
    } else if (uMode == 3) {
      // Mesh gradient
      float w1 = exp(-2.6 * dot(p - vec2(-0.35, 0.28), p - vec2(-0.35, 0.28)));
      float w2 = exp(-2.2 * dot(p - vec2(0.38, -0.22), p - vec2(0.38, -0.22)));
      float w3 = exp(-1.9 * dot(p - vec2(0.05, 0.05), p - vec2(0.05, 0.05)));
      col = uColorC;
      col = mix(col, uColorA, clamp(w1 + w3 * 0.5, 0.0, 1.0));
      col = mix(col, uColorB, clamp(w2 * 0.9 + w3 * 0.45, 0.0, 1.0));
    } else if (uMode == 4) {
      // Aurora curtains
      float wave1 = sin(p.x * 3.2 + 0.6) * 0.14 + sin(p.x * 6.5 - 1.1) * 0.05;
      float wave2 = cos(p.x * 2.4 - 0.8) * 0.16;
      float band1 = exp(-18.0 * pow(p.y - wave1 - 0.12, 2.0));
      float band2 = exp(-11.0 * pow(p.y - wave2 + 0.08, 2.0));
      col = mix(uColorC, uColorA, smoothstep(-0.6, 0.6, p.y));
      col += uColorB * band1 * 0.85;
      col += mix(uColorA, uColorB, 0.5) * band2 * 0.55;
    } else if (uMode == 5) {
      // Spotlight beam
      float cone = smoothstep(0.75, 0.05, abs(p.x) / max(0.25 + (0.65 - p.y) * 0.75, 0.1));
      float falloff = smoothstep(0.65, -0.65, p.y);
      float glow = cone * (0.25 + 0.75 * falloff);
      col = mix(uColorC, uColorA, 0.35 * (1.0 - vUv.y));
      col = mix(col, uColorB, clamp(glow * 0.9, 0.0, 1.0));
    } else if (uMode == 6) {
      // Horizon stage
      float h = p.y;
      float horizonGlow = exp(-28.0 * h * h);
      vec3 sky = mix(uColorA, uColorC, smoothstep(0.0, 0.65, h));
      vec3 ground = mix(uColorA * 0.55, uColorC, smoothstep(0.0, -0.65, h));
      col = h >= 0.0 ? sky : ground;
      col += uColorB * horizonGlow * 0.75;
    } else if (uMode == 7 && uHasImage > 0.5) {
      // Custom image background
      vec2 imgScale = vec2(1.0);
      if (uImageAspect > viewAspect) {
        imgScale.x = viewAspect / uImageAspect;
      } else {
        imgScale.y = uImageAspect / viewAspect;
      }
      vec2 imgUv = (rotate2d(centered - uOffset, uAngle) / max(uScale, 0.15)) * imgScale / vec2(viewAspect, 1.0) + 0.5;
      if (imgUv.x >= 0.0 && imgUv.x <= 1.0 && imgUv.y >= 0.0 && imgUv.y <= 1.0) {
        col = texture2D(uImageMap, imgUv).rgb;
      } else {
        col = uColorC;
      }
    }

    col *= (1.0 - clamp(uDarken, 0.0, 0.95));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

const MODE_INDEX: Record<BackgroundType, number> = {
  solid: 0,
  linear: 1,
  radial: 2,
  mesh: 3,
  aurora: 4,
  spotlight: 5,
  horizon: 6,
  image: 7,
  hdri: 8,
};

interface BackgroundRigProps {
  transparent?: boolean;
}

export const BackgroundRig: React.FC<BackgroundRigProps> = ({
  transparent = false,
}) => {
  const { gl, scene, size } = useThree();
  const type = useBackgroundStore((s) => s.type);
  const imageUrl = useBackgroundStore((s) => s.imageUrl);
  const hdriUrl = useBackgroundStore((s) => s.hdriUrl);

  const [imageTex, setImageTex] = useState<{
    tex: THREE.Texture;
    aspect: number;
  } | null>(null);
  const hdriTexRef = useRef<THREE.Texture | null>(null);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uMode: { value: 3 },
          uColorA: { value: new THREE.Color('#130f26') },
          uColorB: { value: new THREE.Color('#3b1d6e') },
          uColorC: { value: new THREE.Color('#090910') },
          uAngle: { value: (135 * Math.PI) / 180 },
          uScale: { value: 1.0 },
          uOffset: { value: new THREE.Vector2(0, 0) },
          uDarken: { value: 0.15 },
          uResolution: { value: new THREE.Vector2(1280, 720) },
          uImageMap: { value: null },
          uHasImage: { value: 0 },
          uImageAspect: { value: 1.0 },
        },
        vertexShader: BG_VERTEX_SHADER,
        fragmentShader: BG_FRAGMENT_SHADER,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  // Load custom 2D background image
  useEffect(() => {
    if (type !== 'image' || !imageUrl) {
      setImageTex(null);
      return;
    }

    let cancelled = false;
    let loaded: THREE.Texture | null = null;
    new THREE.TextureLoader().load(imageUrl, (tex) => {
      if (cancelled) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      const img = tex.image as { width?: number; height?: number } | undefined;
      const aspect =
        img?.width && img?.height ? img.width / img.height : 16 / 9;
      loaded = tex;
      setImageTex({ tex, aspect });
    });

    return () => {
      cancelled = true;
      if (loaded) loaded.dispose();
    };
  }, [type, imageUrl]);

  // Load equirectangular HDRI / EXR / panorama
  useEffect(() => {
    if (transparent || type !== 'hdri' || !hdriUrl) {
      scene.background = null;
      if (hdriTexRef.current) {
        hdriTexRef.current.dispose();
        hdriTexRef.current = null;
      }
      return;
    }

    let cancelled = false;
    const ext = hdriUrl.split('.').pop()?.toLowerCase() ?? '';
    const onLoaded = (tex: THREE.Texture) => {
      if (cancelled) {
        tex.dispose();
        return;
      }
      tex.mapping = THREE.EquirectangularReflectionMapping;
      if (ext !== 'hdr' && ext !== 'exr') {
        tex.colorSpace = THREE.SRGBColorSpace;
      }
      if (hdriTexRef.current) hdriTexRef.current.dispose();
      hdriTexRef.current = tex;
      scene.background = tex;
    };

    if (ext === 'hdr') {
      new RGBELoader().load(hdriUrl, onLoaded);
    } else if (ext === 'exr') {
      new EXRLoader().load(hdriUrl, onLoaded);
    } else {
      new THREE.TextureLoader().load(hdriUrl, onLoaded);
    }

    return () => {
      cancelled = true;
      scene.background = null;
      if (hdriTexRef.current) {
        hdriTexRef.current.dispose();
        hdriTexRef.current = null;
      }
    };
  }, [hdriUrl, scene, transparent, type]);

  useFrame(() => {
    const bg = useBackgroundStore.getState();

    if (transparent) {
      gl.setClearColor(0x000000, 0);
      scene.background = null;
      return;
    }

    if (bg.type === 'hdri') {
      scene.backgroundBlurriness = bg.hdriBlur;
      scene.backgroundIntensity = bg.hdriIntensity * (1 - bg.darken);
      return;
    }

    material.uniforms.uMode.value = MODE_INDEX[bg.type];
    material.uniforms.uColorA.value.set(bg.colorA);
    material.uniforms.uColorB.value.set(bg.colorB);
    material.uniforms.uColorC.value.set(bg.colorC);
    material.uniforms.uAngle.value = (bg.angleDeg * Math.PI) / 180;
    material.uniforms.uScale.value = bg.scale;
    material.uniforms.uOffset.value.set(bg.offsetX, bg.offsetY);
    material.uniforms.uDarken.value = bg.darken;
    material.uniforms.uResolution.value.set(size.width, size.height);
    material.uniforms.uImageMap.value = imageTex?.tex ?? null;
    material.uniforms.uHasImage.value = imageTex ? 1.0 : 0.0;
    material.uniforms.uImageAspect.value = imageTex?.aspect ?? 1.0;
  });

  if (transparent || type === 'hdri') {
    return null;
  }

  return (
    <mesh
      name="orbit-background-quad"
      frustumCulled={false}
      renderOrder={-1000}
      material={material}
    >
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
};
