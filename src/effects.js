import * as THREE from 'three';

/**
 * Pooled particle & atmospheric effects manager:
 * - Falling winter snow (Points buffer)
 * - Pooled spark/snow/boost/impact bursts (pre-allocated InstancedMesh)
 */
export class EffectsManager {
  constructor(scene, quality = 'medium') {
    this.scene = scene;
    this.quality = quality;

    // 1. Falling Snow System
    this.snowCount = quality === 'high' ? 1400 : quality === 'medium' ? 850 : 400;
    this.snowPositions = new Float32Array(this.snowCount * 3);
    this.snowSpeeds = new Float32Array(this.snowCount);

    for (let i = 0; i < this.snowCount; i++) {
      this.snowPositions[i * 3] = (Math.random() - 0.5) * 360;
      this.snowPositions[i * 3 + 1] = Math.random() * 55;
      this.snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 360;
      this.snowSpeeds[i] = 5 + Math.random() * 6;
    }

    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(this.snowPositions, 3));
    const snowMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.65,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    this.snowPoints = new THREE.Points(snowGeo, snowMat);
    this.scene.add(this.snowPoints);

    // 2. Pooled Particle Cubes for Drift / Boost / Exhaust / Snowball Splash
    this.maxParticles = 240;
    this.particles = [];
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push({
        active: false,
        life: 0,
        maxLife: 1,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        scale: 0.2,
        color: new THREE.Color(0xffffff),
      });
    }
    this.nextParticleIdx = 0;

    const pGeo = new THREE.BoxGeometry(0.28, 0.28, 0.28);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.instancedParticles = new THREE.InstancedMesh(pGeo, pMat, this.maxParticles);
    this.instancedParticles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.instancedParticles.frustumCulled = false;

    this._dummy = new THREE.Object3D();
    for (let i = 0; i < this.maxParticles; i++) {
      this._dummy.scale.setScalar(0);
      this._dummy.updateMatrix();
      this.instancedParticles.setMatrixAt(i, this._dummy.matrix);
      this.instancedParticles.setColorAt(i, new THREE.Color(0xffffff));
    }
    this.scene.add(this.instancedParticles);
  }

  setQuality(quality) {
    this.quality = quality;
    const activeCount = quality === 'high' ? this.snowCount : quality === 'medium' ? Math.floor(this.snowCount * 0.65) : Math.floor(this.snowCount * 0.35);
    this.snowPoints.geometry.setDrawRange(0, activeCount);
  }

  spawnBurst(x, y, z, colorHex, count = 8, speed = 6, scale = 0.26, life = 0.45) {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.nextParticleIdx];
      this.nextParticleIdx = (this.nextParticleIdx + 1) % this.maxParticles;

      p.active = true;
      p.life = life * (0.7 + Math.random() * 0.5);
      p.maxLife = p.life;
      p.pos.set(x, y, z);
      p.vel.set(
        (Math.random() - 0.5) * speed,
        Math.random() * speed * 0.75 + 1.2,
        (Math.random() - 0.5) * speed
      );
      p.scale = scale * (0.7 + Math.random() * 0.6);
      p.color.setHex(colorHex);
    }
  }

  spawnExhaust(player, dtAccum) {
    if (dtAccum < 0.04) return false;
    const p = this.particles[this.nextParticleIdx];
    this.nextParticleIdx = (this.nextParticleIdx + 1) % this.maxParticles;

    const backX = -Math.sin(player.yaw) * 1.45;
    const backZ = -Math.cos(player.yaw) * 1.45;
    p.active = true;
    p.life = player.boostTimer > 0 ? 0.34 : 0.26;
    p.maxLife = p.life;
    p.pos.set(
      player.position.x + backX + (Math.random() - 0.5) * 0.4,
      player.position.y + 0.55,
      player.position.z + backZ + (Math.random() - 0.5) * 0.4
    );
    p.vel.set((Math.random() - 0.5) * 1.4, 1.4 + Math.random() * 1.0, (Math.random() - 0.5) * 1.4);

    if (player.boostTimer > 0) {
      p.color.setHex(0x3bf0ff);
      p.scale = 0.36;
    } else if (player.isDrifting) {
      p.color.setHex(player.driftCharge > 0.9 ? 0xffa62b : 0x8de8ff);
      p.scale = 0.28;
    } else {
      p.color.setHex(0xe9f6ff);
      p.scale = 0.2;
    }
    return true;
  }

  update(dt, time) {
    // Update falling snow
    const attr = this.snowPoints.geometry.getAttribute('position');
    const arr = attr.array;
    const windX = Math.sin(time * 0.4) * 2.5;
    for (let i = 0; i < this.snowCount; i++) {
      const idx = i * 3;
      arr[idx] += windX * dt;
      arr[idx + 1] -= this.snowSpeeds[i] * dt;
      arr[idx + 2] += 1.2 * dt;

      if (arr[idx + 1] < -1) {
        arr[idx + 1] = 52;
        arr[idx] = (Math.random() - 0.5) * 360;
        arr[idx + 2] = (Math.random() - 0.5) * 360;
      }
    }
    attr.needsUpdate = true;

    // Update pooled particles
    let needsColor = false;
    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.particles[i];
      if (!p.active) continue;

      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        this._dummy.scale.setScalar(0);
        this._dummy.updateMatrix();
        this.instancedParticles.setMatrixAt(i, this._dummy.matrix);
        continue;
      }

      p.pos.addScaledVector(p.vel, dt);
      p.vel.y -= 8 * dt;
      const ratio = p.life / p.maxLife;
      this._dummy.position.copy(p.pos);
      this._dummy.scale.setScalar(p.scale * ratio);
      this._dummy.rotation.set(time * 3 + i, time * 2, 0);
      this._dummy.updateMatrix();
      this.instancedParticles.setMatrixAt(i, this._dummy.matrix);
      this.instancedParticles.setColorAt(i, p.color);
      needsColor = true;
    }

    this.instancedParticles.instanceMatrix.needsUpdate = true;
    if (needsColor && this.instancedParticles.instanceColor) {
      this.instancedParticles.instanceColor.needsUpdate = true;
    }
  }

  dispose() {
    this.snowPoints.geometry.dispose();
    this.snowPoints.material.dispose();
    this.instancedParticles.geometry.dispose();
    this.instancedParticles.material.dispose();
  }
}
