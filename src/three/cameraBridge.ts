import type * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { Vec3 } from '@/types/scene';

class CameraBridge {
  private camera: THREE.PerspectiveCamera | null = null;
  private controls: OrbitControlsImpl | null = null;

  register(camera: THREE.PerspectiveCamera, controls: OrbitControlsImpl | null): void {
    this.camera = camera;
    this.controls = controls;
  }

  getCamera(): THREE.PerspectiveCamera | null {
    return this.camera;
  }

  getControls(): OrbitControlsImpl | null {
    return this.controls;
  }

  getPose(): { position: Vec3; target: Vec3 } {
    const pos = this.camera?.position;
    const tgt = this.controls?.target;
    return {
      position: pos ? [pos.x, pos.y, pos.z] : [1.35, 0.35, 3.1],
      target: tgt ? [tgt.x, tgt.y, tgt.z] : [0, 0, 0],
    };
  }

  setPose(position: Vec3, target: Vec3): void {
    if (this.camera) {
      this.camera.position.set(position[0], position[1], position[2]);
    }
    if (this.controls) {
      this.controls.target.set(target[0], target[1], target[2]);
      this.controls.update();
    }
  }
}

export const cameraBridge = new CameraBridge();
