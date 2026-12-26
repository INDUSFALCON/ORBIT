import * as THREE from 'three';
import { OutputShader } from 'three/examples/jsm/shaders/OutputShader.js';

interface RenderContext {
  gl: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
}

class HighResExportBridge {
  private ctx: RenderContext | null = null;

  register(ctx: RenderContext): void {
    this.ctx = ctx;
  }

  isReady(): boolean {
    return this.ctx !== null;
  }

  /**
   * Renders the 3D scene directly to an offscreen MSAA WebGLRenderTarget at exact
   * target dimensions, applies ACESFilmic tone mapping + sRGB conversion, and
   * returns top-down RGBA bytes ready for PNG/JPG encoding or FFmpeg pipe.
   */
  renderFrameRGBA(options: {
    width: number;
    height: number;
    transparent: boolean;
  }): Uint8ClampedArray {
    if (!this.ctx) {
      throw new Error('3D renderer is not initialized yet.');
    }

    const { gl, scene, camera } = this.ctx;
    const { width, height, transparent } = options;

    const prevTarget = gl.getRenderTarget();
    const prevClearColor = new THREE.Color();
    gl.getClearColor(prevClearColor);
    const prevClearAlpha = gl.getClearAlpha();
    const prevAspect = camera.aspect;
    const prevSceneBg = scene.background;

    const bgQuad = scene.getObjectByName('orbit-background-quad') as THREE.Mesh | undefined;
    const floorGrid = scene.getObjectByName('orbit-floor-grid');
    const prevBgVisible = bgQuad?.visible ?? true;
    const prevGridVisible = floorGrid?.visible ?? true;

    let prevBgResolution: THREE.Vector2 | null = null;
    if (bgQuad?.material instanceof THREE.ShaderMaterial && bgQuad.material.uniforms.uResolution) {
      prevBgResolution = (bgQuad.material.uniforms.uResolution.value as THREE.Vector2).clone();
      (bgQuad.material.uniforms.uResolution.value as THREE.Vector2).set(width, height);
    }

    const msaaSamples = gl.capabilities.isWebGL2
      ? Math.min(4, gl.capabilities.maxSamples || 4)
      : 0;

    const hdrTarget = new THREE.WebGLRenderTarget(width, height, {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      samples: msaaSamples,
      depthBuffer: true,
    });

    const ldrTarget = new THREE.WebGLRenderTarget(width, height, {
      type: THREE.UnsignedByteType,
      format: THREE.RGBAFormat,
      depthBuffer: false,
    });

    const outputMat = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.clone(OutputShader.uniforms),
      vertexShader: OutputShader.vertexShader,
      fragmentShader: OutputShader.fragmentShader,
      defines: {
        ACES_FILMIC_TONE_MAPPING: true,
        SRGB_TRANSFER: true,
      },
      depthTest: false,
      depthWrite: false,
    });

    const postScene = new THREE.Scene();
    const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeom = new THREE.PlaneGeometry(2, 2);
    const quadMesh = new THREE.Mesh(quadGeom, outputMat);
    postScene.add(quadMesh);

    try {
      if (floorGrid) floorGrid.visible = false;
      if (transparent) {
        if (bgQuad) bgQuad.visible = false;
        scene.background = null;
      }

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      // Pass 1: HDR MSAA scene render
      gl.setRenderTarget(hdrTarget);
      gl.setClearColor(0x000000, transparent ? 0 : 1);
      gl.clear(true, true, true);
      gl.render(scene, camera);

      // Pass 2: ACESFilmic tone mapping + sRGB conversion
      outputMat.uniforms.tDiffuse.value = hdrTarget.texture;
      outputMat.uniforms.toneMappingExposure.value = gl.toneMappingExposure;

      gl.setRenderTarget(ldrTarget);
      gl.setClearColor(0x000000, 0);
      gl.clear(true, false, false);
      gl.render(postScene, postCam);

      // Read bottom-up WebGL buffer and flip to top-down RGBA
      const raw = new Uint8Array(width * height * 4);
      gl.readRenderTargetPixels(ldrTarget, 0, 0, width, height, raw);

      const flipped = new Uint8ClampedArray(width * height * 4);
      const rowBytes = width * 4;
      for (let y = 0; y < height; y++) {
        const srcStart = (height - 1 - y) * rowBytes;
        const dstStart = y * rowBytes;
        flipped.set(raw.subarray(srcStart, srcStart + rowBytes), dstStart);
      }

      return flipped;
    } finally {
      if (bgQuad) {
        bgQuad.visible = prevBgVisible;
        if (
          prevBgResolution &&
          bgQuad.material instanceof THREE.ShaderMaterial &&
          bgQuad.material.uniforms.uResolution
        ) {
          (bgQuad.material.uniforms.uResolution.value as THREE.Vector2).copy(
            prevBgResolution,
          );
        }
      }
      if (floorGrid) floorGrid.visible = prevGridVisible;
      scene.background = prevSceneBg;
      camera.aspect = prevAspect;
      camera.updateProjectionMatrix();
      gl.setClearColor(prevClearColor, prevClearAlpha);
      gl.setRenderTarget(prevTarget);

      quadGeom.dispose();
      outputMat.dispose();
      hdrTarget.dispose();
      ldrTarget.dispose();
    }
  }

  async encodeImageBytes(options: {
    width: number;
    height: number;
    format: 'png' | 'jpg' | 'transparent-png';
  }): Promise<Uint8Array> {
    const transparent = options.format === 'transparent-png';
    const rgba = this.renderFrameRGBA({
      width: options.width,
      height: options.height,
      transparent,
    });

    const canvas = document.createElement('canvas');
    canvas.width = options.width;
    canvas.height = options.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not create 2D canvas context for image encoding.');
    }

    const imageData = new ImageData(
      new Uint8ClampedArray(rgba),
      options.width,
      options.height,
    );
    ctx.putImageData(imageData, 0, 0);

    const mime = options.format === 'jpg' ? 'image/jpeg' : 'image/png';
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to encode image blob.'))),
        mime,
        options.format === 'jpg' ? 0.95 : undefined,
      );
    });

    return new Uint8Array(await blob.arrayBuffer());
  }
}

export const exportBridge = new HighResExportBridge();
