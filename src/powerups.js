import * as THREE from 'three';

export const POWERUP_DEFS = {
  SNOWBALL: { id: 'SNOWBALL', label: 'SNOWBALL', icon: '❄️' },
  ROCKET: { id: 'ROCKET', label: 'ROCKET', icon: '🚀' },
  BANANA: { id: 'BANANA', label: 'BANANA', icon: '🍌' },
  SHIELD: { id: 'SHIELD', label: 'SHIELD', icon: '🛡️' },
  TURBO: { id: 'TURBO', label: 'TURBO', icon: '⚡' },
  BOMB: { id: 'BOMB', label: 'HTML BOMB', icon: '💣' },
};

function createMysteryBoxTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 128, 128);
  grad.addColorStop(0, '#3bf0ff');
  grad.addColorStop(0.5, '#1d7afc');
  grad.addColorStop(1, '#a84cff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 116, 116);

  ctx.fillStyle = '#ffd13b';
  ctx.font = 'bold 78px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 64, 68);

  return new THREE.CanvasTexture(canvas);
}

function createBananaMesh() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffe033, roughness: 0.35 });
  const tipMat = new THREE.MeshStandardMaterial({ color: 0x4b3315, roughness: 0.8 });

  const body = new THREE.Mesh(
    new THREE.TorusGeometry(0.52, 0.16, 8, 14, Math.PI * 0.9),
    mat
  );
  body.rotation.x = Math.PI * 0.5;
  body.position.y = 0.28;
  body.castShadow = true;
  g.add(body);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.24, 6), tipMat);
  stem.position.set(0.48, 0.36, 0);
  g.add(stem);
  return g;
}

function createHtmlBombMesh() {
  const g = new THREE.Group();
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.75, 14, 12),
    new THREE.MeshStandardMaterial({
      color: 0x1b2030,
      emissive: 0xff2e55,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    })
  );
  sphere.castShadow = true;
  g.add(sphere);

  const fuse = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 0.4, 8),
    new THREE.MeshStandardMaterial({ color: 0xffd13b, emissive: 0xff8c00, emissiveIntensity: 0.8 })
  );
  fuse.position.y = 0.82;
  g.add(fuse);

  return g;
}

export class PowerUpManager {
  constructor(scene, boxPositions, track) {
    this.scene = scene;
    this.track = track;

    const boxTex = createMysteryBoxTexture();
    const boxGeo = new THREE.BoxGeometry(1.55, 1.55, 1.55);
    const boxMat = new THREE.MeshStandardMaterial({
      map: boxTex,
      emissive: 0x164a96,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    });

    this.boxes = boxPositions.map((pos) => {
      const mesh = new THREE.Mesh(boxGeo, boxMat);
      mesh.position.copy(pos);
      mesh.castShadow = true;
      this.scene.add(mesh);
      return { basePos: pos.clone(), mesh, active: true, respawnTimer: 0 };
    });

    // Pooled Snowballs
    this.snowballs = [];
    const sbGeo = new THREE.SphereGeometry(0.66, 14, 12);
    const sbMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x8de8ff,
      emissiveIntensity: 0.4,
    });
    for (let i = 0; i < 10; i++) {
      const mesh = new THREE.Mesh(sbGeo, sbMat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.snowballs.push({
        active: false,
        ownerIndex: -1,
        pos: new THREE.Vector3(),
        dir: new THREE.Vector3(),
        speed: 74,
        life: 0,
        mesh,
      });
    }

    // Pooled Bananas
    this.bananas = [];
    for (let i = 0; i < 12; i++) {
      const mesh = createBananaMesh();
      mesh.visible = false;
      this.scene.add(mesh);
      this.bananas.push({
        active: false,
        ownerIndex: -1,
        pos: new THREE.Vector3(),
        life: 0,
        armTimer: 0,
        mesh,
      });
    }

    // Pooled HTML Bombs + Shockwave Rings
    this.bombs = [];
    for (let i = 0; i < 6; i++) {
      const mesh = createHtmlBombMesh();
      mesh.visible = false;
      this.scene.add(mesh);
      this.bombs.push({
        active: false,
        ownerIndex: -1,
        pos: new THREE.Vector3(),
        dir: new THREE.Vector3(),
        speed: 56,
        fuse: 0,
        mesh,
      });
    }

    this.shockwaves = [];
    const ringGeo = new THREE.RingGeometry(0.8, 1.6, 28);
    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xff6b2b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      });
      const mesh = new THREE.Mesh(ringGeo, mat);
      mesh.rotation.x = -Math.PI * 0.5;
      mesh.visible = false;
      this.scene.add(mesh);
      this.shockwaves.push({ active: false, life: 0, maxLife: 0.5, mesh });
    }

    this._trackQuery = {};
  }

  _rollRandomPowerup(racer) {
    const pool = ['SNOWBALL', 'ROCKET', 'BANANA', 'SHIELD', 'TURBO', 'BOMB'];
    if (racer.positionRank >= 4 && Math.random() < 0.4) {
      return Math.random() < 0.55 ? POWERUP_DEFS.ROCKET : POWERUP_DEFS.BOMB;
    }
    if (racer.positionRank === 1 && Math.random() < 0.4) {
      return Math.random() < 0.55 ? POWERUP_DEFS.BANANA : POWERUP_DEFS.SHIELD;
    }
    return POWERUP_DEFS[pool[Math.floor(Math.random() * pool.length)]];
  }

  activatePowerup(racer, allRacers, effects, audio) {
    if (!racer.heldPowerup) return false;
    const type = racer.heldPowerup.id;
    racer.heldPowerup = null;

    if (type === 'TURBO') {
      racer.applyBoost(1.9, 15);
      racer.setNotification('⚡ TURBO BOOST!');
      if (audio && !racer.isAI) audio.playBoost();
      if (effects) effects.spawnBurst(racer.position.x, racer.position.y + 0.6, racer.position.z, 0x3bf0ff, 14, 10);
      return true;
    }

    if (type === 'ROCKET') {
      racer.activateRocket(2.6);
      racer.setNotification('🚀 ROCKET LAUNCH!');
      if (audio && !racer.isAI) audio.playBoost();
      if (effects) effects.spawnBurst(racer.position.x, racer.position.y + 0.8, racer.position.z, 0xffd13b, 20, 12);
      return true;
    }

    if (type === 'SHIELD') {
      racer.activateShield(6.5);
      racer.setNotification('🛡️ SHIELD ACTIVE!');
      if (audio && !racer.isAI) audio.playShield();
      if (effects) effects.spawnBurst(racer.position.x, racer.position.y + 1.0, racer.position.z, 0x99f2ff, 12, 8);
      return true;
    }

    if (type === 'BANANA') {
      const slot = this.bananas.find((b) => !b.active);
      if (slot) {
        const backX = -Math.sin(racer.yaw);
        const backZ = -Math.cos(racer.yaw);
        slot.active = true;
        slot.ownerIndex = racer.index;
        slot.life = 22;
        slot.armTimer = 0.5;
        slot.pos.set(racer.position.x + backX * 2.6, racer.position.y + 0.06, racer.position.z + backZ * 2.6);
        slot.mesh.position.copy(slot.pos);
        slot.mesh.visible = true;
      }
      racer.setNotification('🍌 BANANA DROPPED!');
      if (audio && !racer.isAI) audio.playJump();
      return true;
    }

    if (type === 'SNOWBALL') {
      const slot = this.snowballs.find((s) => !s.active);
      if (slot) {
        const fwdX = Math.sin(racer.yaw);
        const fwdZ = Math.cos(racer.yaw);
        slot.active = true;
        slot.ownerIndex = racer.index;
        slot.dir.set(fwdX, 0, fwdZ).normalize();
        slot.pos.set(racer.position.x + fwdX * 2.4, racer.position.y + 0.9, racer.position.z + fwdZ * 2.4);
        slot.life = 3.0;
        slot.mesh.position.copy(slot.pos);
        slot.mesh.visible = true;
      }
      racer.setNotification('❄️ SNOWBALL FIRED!');
      if (audio && !racer.isAI) audio.playSnowballThrow();
      return true;
    }

    if (type === 'BOMB') {
      const slot = this.bombs.find((b) => !b.active);
      if (slot) {
        const fwdX = Math.sin(racer.yaw);
        const fwdZ = Math.cos(racer.yaw);
        slot.active = true;
        slot.ownerIndex = racer.index;
        slot.dir.set(fwdX, 0, fwdZ).normalize();
        slot.pos.set(racer.position.x + fwdX * 2.6, racer.position.y + 0.95, racer.position.z + fwdZ * 2.6);
        slot.fuse = 1.45;
        slot.mesh.position.copy(slot.pos);
        slot.mesh.visible = true;
      }
      racer.setNotification('💣 HTML BOMB THROWN!');
      if (audio && !racer.isAI) audio.playSnowballThrow();
      return true;
    }

    return false;
  }

  _detonateBomb(bomb, allRacers, effects, audio) {
    bomb.active = false;
    bomb.mesh.visible = false;

    const sw = this.shockwaves.find((s) => !s.active);
    if (sw) {
      sw.active = true;
      sw.life = 0.55;
      sw.maxLife = 0.55;
      sw.mesh.position.set(bomb.pos.x, bomb.pos.y + 0.2, bomb.pos.z);
      sw.mesh.scale.setScalar(1);
      sw.mesh.visible = true;
    }

    if (effects) {
      effects.spawnBurst(bomb.pos.x, bomb.pos.y + 0.5, bomb.pos.z, 0xff5b2e, 26, 15, 0.42, 0.65);
      effects.spawnBurst(bomb.pos.x, bomb.pos.y + 0.8, bomb.pos.z, 0xffd13b, 18, 12, 0.35, 0.55);
    }
    if (audio) audio.playExplosion();

    const blastRadiusSq = 11.5 * 11.5;
    for (let i = 0; i < allRacers.length; i++) {
      const target = allRacers[i];
      const dx = target.position.x - bomb.pos.x;
      const dz = target.position.z - bomb.pos.z;
      if (dx * dx + dz * dz < blastRadiusSq) {
        if (target.shieldTimer > 0) {
          target.shieldTimer = 0;
          target.setNotification('🛡️ SHIELD BLOCKED HTML BOMB!');
        } else {
          target.applySpinout(1.3);
          target.jumpVy = Math.max(target.jumpVy, 7.5);
          target.setNotification('💥 BOOM! HIT BY HTML BOMB!');
        }
      }
    }
  }

  update(dt, time, racers, obstacles, effects, audio) {
    // 1. Mystery Boxes
    for (let i = 0; i < this.boxes.length; i++) {
      const b = this.boxes[i];
      if (!b.active) {
        b.respawnTimer -= dt;
        if (b.respawnTimer <= 0) {
          b.active = true;
          b.mesh.visible = true;
        }
        continue;
      }

      b.mesh.rotation.y = time * 1.9 + i;
      b.mesh.rotation.x = Math.sin(time * 2 + i) * 0.25;
      b.mesh.position.y = b.basePos.y + Math.sin(time * 3 + i) * 0.28;

      for (let r = 0; r < racers.length; r++) {
        const p = racers[r];
        const dx = p.position.x - b.basePos.x;
        const dz = p.position.z - b.basePos.z;
        if (dx * dx + dz * dz < 4.9) {
          b.active = false;
          b.respawnTimer = 5.0;
          b.mesh.visible = false;
          if (!p.heldPowerup) {
            p.heldPowerup = this._rollRandomPowerup(p);
            p.setNotification(`${p.heldPowerup.icon} GOT ${p.heldPowerup.label}!`);
          } else {
            p.boostMeter = Math.min(100, p.boostMeter + 35);
          }
          if (effects) effects.spawnBurst(b.basePos.x, b.basePos.y, b.basePos.z, 0x3bf0ff, 10, 7);
          if (audio && !p.isAI) audio.playFishCollect();
          break;
        }
      }
    }

    // 2. Snowballs
    for (let i = 0; i < this.snowballs.length; i++) {
      const sb = this.snowballs[i];
      if (!sb.active) continue;
      sb.life -= dt;
      if (sb.life <= 0) {
        sb.active = false;
        sb.mesh.visible = false;
        continue;
      }

      sb.pos.addScaledVector(sb.dir, sb.speed * dt);
      const info = this.track.getClosestTrackInfo(sb.pos, this._trackQuery);
      sb.pos.y = info.groundY + 0.9;
      sb.mesh.position.copy(sb.pos);

      let hit = false;
      for (let r = 0; r < racers.length; r++) {
        const target = racers[r];
        if (target.index === sb.ownerIndex) continue;
        const dx = target.position.x - sb.pos.x;
        const dz = target.position.z - sb.pos.z;
        if (dx * dx + dz * dz < 5.0) {
          if (target.applySnowballHit(2.1)) {
            target.setNotification('🥶 HIT BY SNOWBALL! SLOWED!');
            if (audio && !target.isAI) audio.playSnowballHit();
          } else {
            target.shieldTimer = 0;
            target.setNotification('🛡️ SHIELD BLOCKED SNOWBALL!');
            if (audio && !target.isAI) audio.playShield();
          }
          if (effects) effects.spawnBurst(sb.pos.x, sb.pos.y, sb.pos.z, 0xe8f7ff, 16, 11);
          hit = true;
          break;
        }
      }
      if (hit) {
        sb.active = false;
        sb.mesh.visible = false;
      }
    }

    // 3. Bananas (jumpable if jumpHeight >= 0.55!)
    for (let i = 0; i < this.bananas.length; i++) {
      const bn = this.bananas[i];
      if (!bn.active) continue;
      bn.life -= dt;
      if (bn.armTimer > 0) bn.armTimer -= dt;
      if (bn.life <= 0) {
        bn.active = false;
        bn.mesh.visible = false;
        continue;
      }

      for (let r = 0; r < racers.length; r++) {
        const target = racers[r];
        if (bn.armTimer > 0 && target.index === bn.ownerIndex) continue;
        if (target.jumpHeight >= 0.55) continue; // Jump over banana!
        const dx = target.position.x - bn.pos.x;
        const dz = target.position.z - bn.pos.z;
        if (dx * dx + dz * dz < 4.0) {
          bn.active = false;
          bn.mesh.visible = false;
          if (target.applySpinout(1.2)) {
            target.setNotification('🍌 SLIPPED ON BANANA!');
            if (audio && !target.isAI) audio.playBananaSlip();
          } else {
            target.shieldTimer = 0;
            target.setNotification('🛡️ SHIELD SMASHED BANANA!');
            if (audio && !target.isAI) audio.playShield();
          }
          if (effects) effects.spawnBurst(bn.pos.x, bn.pos.y + 0.5, bn.pos.z, 0xffe033, 14, 8);
          break;
        }
      }
    }

    // 4. HTML Bombs
    for (let i = 0; i < this.bombs.length; i++) {
      const bomb = this.bombs[i];
      if (!bomb.active) continue;
      bomb.fuse -= dt;
      bomb.pos.addScaledVector(bomb.dir, bomb.speed * dt);
      const info = this.track.getClosestTrackInfo(bomb.pos, this._trackQuery);
      bomb.pos.y = info.groundY + 0.95;
      bomb.mesh.position.copy(bomb.pos);
      bomb.mesh.rotation.x += dt * 8;
      bomb.mesh.scale.setScalar(1 + Math.sin(time * 24) * 0.14);

      let directHit = false;
      for (let r = 0; r < racers.length; r++) {
        const target = racers[r];
        if (target.index === bomb.ownerIndex && bomb.fuse > 1.0) continue;
        const dx = target.position.x - bomb.pos.x;
        const dz = target.position.z - bomb.pos.z;
        if (dx * dx + dz * dz < 5.2) {
          directHit = true;
          break;
        }
      }

      if (directHit || bomb.fuse <= 0) {
        this._detonateBomb(bomb, racers, effects, audio);
      }
    }

    // 5. Explosion Shockwaves
    for (let i = 0; i < this.shockwaves.length; i++) {
      const sw = this.shockwaves[i];
      if (!sw.active) continue;
      sw.life -= dt;
      if (sw.life <= 0) {
        sw.active = false;
        sw.mesh.visible = false;
        continue;
      }
      const p = 1 - sw.life / sw.maxLife;
      sw.mesh.scale.setScalar(1 + p * 8.5);
      sw.mesh.material.opacity = (1 - p) * 0.85;
    }
  }

  reset() {
    this.boxes.forEach((b) => {
      b.active = true;
      b.respawnTimer = 0;
      b.mesh.visible = true;
    });
    this.snowballs.forEach((s) => {
      s.active = false;
      s.mesh.visible = false;
    });
    this.bananas.forEach((b) => {
      b.active = false;
      b.mesh.visible = false;
    });
    this.bombs.forEach((b) => {
      b.active = false;
      b.mesh.visible = false;
    });
    this.shockwaves.forEach((s) => {
      s.active = false;
      s.mesh.visible = false;
    });
  }
}
