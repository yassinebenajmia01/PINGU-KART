import * as THREE from 'three';

export class CameraSystem {
  constructor() {
    this.cameras = [
      new THREE.PerspectiveCamera(62, 1, 0.3, 600),
      new THREE.PerspectiveCamera(62, 1, 0.3, 600),
    ];
    this.menuCamera = new THREE.PerspectiveCamera(54, 1, 0.3, 650);
    this.sensitivity = 1.0;

    this._desiredPos = new THREE.Vector3();
    this._lookTarget = new THREE.Vector3();
  }

  setSensitivity(val) {
    this.sensitivity = Math.max(0.5, Math.min(2.0, val));
  }

  updateAspect(width, height, isSplitScreen) {
    const safeH = Math.max(1, height);
    this.menuCamera.aspect = width / safeH;
    this.menuCamera.updateProjectionMatrix();

    const camAspect = isSplitScreen ? (width * 0.5) / safeH : width / safeH;
    for (let i = 0; i < this.cameras.length; i++) {
      this.cameras[i].aspect = camAspect;
      this.cameras[i].updateProjectionMatrix();
    }
  }

  snapToPlayer(index, player) {
    const cam = this.cameras[index];
    if (!cam || !player) return;
    const backX = -Math.sin(player.yaw) * 8.5;
    const backZ = -Math.cos(player.yaw) * 8.5;
    cam.position.set(player.position.x + backX, player.position.y + 4.3, player.position.z + backZ);
    cam.lookAt(player.position.x, player.position.y + 1.4, player.position.z);
  }

  updateMenuCamera(time) {
    const angle = time * 0.16;
    const radius = 34;
    this.menuCamera.position.set(
      Math.cos(angle) * radius,
      14 + Math.sin(time * 0.4) * 2.5,
      Math.sin(angle) * radius - 6
    );
    this.menuCamera.lookAt(0, 1.5, -3);
  }

  updateRaceCameras(dt, players) {
    for (let i = 0; i < players.length; i++) {
      const p = players[i];
      const cam = this.cameras[i];
      if (!cam) continue;

      const speedRatio = Math.min(1.4, Math.abs(p.speed) / p.baseMaxSpeed);
      const dist = 7.8 + speedRatio * 1.4;
      const height = 3.8 + speedRatio * 0.45;

      const backX = -Math.sin(p.yaw) * dist;
      const backZ = -Math.cos(p.yaw) * dist;

      this._desiredPos.set(
        p.position.x + backX,
        p.position.y + height + (p.jumpHeight || 0) * 0.55,
        p.position.z + backZ
      );

      const followAlpha = Math.min(1, dt * (7.5 * this.sensitivity));
      cam.position.lerp(this._desiredPos, followAlpha);

      // Subtle collision shake
      if (p.cameraShake > 0.01) {
        const amp = p.cameraShake * 0.45;
        cam.position.x += (Math.random() - 0.5) * amp;
        cam.position.y += (Math.random() - 0.5) * amp;
      }

      // Speed-based FOV effect
      const targetFov = p.boostTimer > 0 ? 74 : 60 + speedRatio * 8;
      if (Math.abs(cam.fov - targetFov) > 0.05) {
        cam.fov = THREE.MathUtils.lerp(cam.fov, targetFov, Math.min(1, dt * 6));
        cam.updateProjectionMatrix();
      }

      const lookAheadX = Math.sin(p.yaw) * 4.5;
      const lookAheadZ = Math.cos(p.yaw) * 4.5;
      this._lookTarget.set(
        p.position.x + lookAheadX,
        p.position.y + 1.45,
        p.position.z + lookAheadZ
      );
      cam.lookAt(this._lookTarget);
    }
  }
}
