import * as THREE from 'three';
import { createKartModel } from './kart.js';
import { CHARACTER_ROSTER } from './penguin.js';

export class PlayerKart {
  constructor(index, config, track) {
    this.index = index;
    this.name = config.name || (index === 0 ? 'Pingu Blue' : 'Pingu Red');
    this.color = config.color || (index === 0 ? '#1d7afc' : '#ff3b5c');
    this.style = config.style || 'classic';
    this.charDef = CHARACTER_ROSTER[this.style] || CHARACTER_ROSTER.classic;
    this.track = track;

    this.kart = createKartModel({
      kartColor: this.color,
      penguinStyle: this.style,
    });
    this.mesh = this.kart.mesh;

    // Physics state
    this.position = new THREE.Vector3();
    this.velocity = new THREE.Vector3();
    this.yaw = 0;
    this.speed = 0;
    this.radius = 1.45;
    this.smoothSteer = 0;
    this.steeringAssist = true;

    const stats = this.charDef.stats;
    this.baseMaxSpeed = 42 * stats.speed;
    this.accelRate = 36 * stats.accel;
    this.brakeRate = 50;
    this.reverseMax = -16;
    this.friction = 14;
    this.handlingMultiplier = stats.handling;

    // Drift & Boost state
    this.isDrifting = false;
    this.driftDir = 0;
    this.driftCharge = 0;
    this.boostTimer = 0;
    this.boostExtraSpeed = 0;
    this.boostMeter = 0; // 0..100 connected to HTML <progress>

    // Status Effects
    this.shieldTimer = 0;
    this.slowTimer = 0;
    this.iceSlipTimer = 0;
    this.magnetTimer = 0;
    this.cameraShake = 0;
    this.boostPadCooldown = 0;

    // Gameplay & Race State
    this.fishCount = 0;
    this.heldPowerup = null;
    this.lap = 1;
    this.nextCheckpointIndex = 0;
    this.passedCheckpoints = [false, false, false, false, false];
    this.finished = false;
    this.finishTime = 0;
    this.lapStartTime = 0;
    this.bestLapTime = Infinity;
    this.trackT = 0;
    this.raceProgress = 0;
    this.positionRank = index + 1;

    this.notificationText = 'Get ready!';
    this.notificationTimer = 0;

    this._trackQuery = {};
    this._exhaustAccum = 0;
  }

  reset(startTransform) {
    this.position.copy(startTransform.position);
    this.velocity.set(0, 0, 0);
    this.yaw = startTransform.yaw;
    this.speed = 0;
    this.smoothSteer = 0;

    this.isDrifting = false;
    this.driftDir = 0;
    this.driftCharge = 0;
    this.boostTimer = 0;
    this.boostExtraSpeed = 0;
    this.boostMeter = 0;

    this.shieldTimer = 0;
    this.slowTimer = 0;
    this.iceSlipTimer = 0;
    this.magnetTimer = 0;
    this.cameraShake = 0;
    this.boostPadCooldown = 0;

    this.fishCount = 0;
    this.heldPowerup = null;
    this.lap = 1;
    this.nextCheckpointIndex = 0;
    this.passedCheckpoints = [false, false, false, false, false];
    this.finished = false;
    this.finishTime = 0;
    this.lapStartTime = 0;
    this.bestLapTime = Infinity;
    this.trackT = 0;
    this.raceProgress = 0;
    this.setNotification(`${this.charDef.icon} ${this.charDef.name} ready!`);

    this.mesh.position.copy(this.position);
    this.mesh.rotation.set(0, this.yaw, 0);
  }

  resetToTrackCenter() {
    const info = this.track.getClosestTrackInfo(this.position, this._trackQuery);
    this.position.set(info.point.x, info.groundY + 0.08, info.point.z);
    this.yaw = Math.atan2(info.tangent.x, info.tangent.z);
    this.velocity.set(0, 0, 0);
    this.speed = Math.max(8, this.speed * 0.5);
    this.isDrifting = false;
    this.driftDir = 0;
    this.driftCharge = 0;
    this.setNotification('🔄 Back on track!', 1.5);
  }

  setNotification(text, duration = 2.4) {
    this.notificationText = text;
    this.notificationTimer = duration;
  }

  addFish(amount = 1) {
    this.fishCount += amount;
    this.boostMeter = Math.min(100, this.boostMeter + 20 * amount);
    if (this.boostMeter >= 100) {
      this.boostMeter = 0;
      this.applyBoost(1.3, 12);
      this.setNotification('🐟 FULL FISH METER! MINI-BOOST!');
    } else {
      this.setNotification(`🐟 +${amount} Fish (${this.fishCount})`);
    }
  }

  applyBoost(duration = 1.4, extraSpeed = 14) {
    this.boostTimer = Math.max(this.boostTimer, duration);
    this.boostExtraSpeed = Math.max(this.boostExtraSpeed, extraSpeed);
  }

  activateShield(duration = 6.0) {
    this.shieldTimer = Math.max(this.shieldTimer, duration);
  }

  applySnowballHit(duration = 2.0) {
    if (this.shieldTimer > 0) return;
    this.slowTimer = Math.max(this.slowTimer, duration);
    this.speed *= 0.55;
    this.cameraShake = Math.max(this.cameraShake, 0.7);
  }

  getMaxSpeed() {
    const fishBonus = Math.min(6, this.fishCount * 0.45);
    let max = this.baseMaxSpeed + fishBonus;
    if (this.boostTimer > 0) max += this.boostExtraSpeed;
    if (this.slowTimer > 0) max *= 0.58;
    return max;
  }

  update(dt, time, input, canDrive, effects, audio) {
    if (this.notificationTimer > 0) {
      this.notificationTimer -= dt;
      if (this.notificationTimer <= 0) {
        this.notificationText = '';
      }
    }

    if (this.boostTimer > 0) this.boostTimer = Math.max(0, this.boostTimer - dt);
    if (this.shieldTimer > 0) this.shieldTimer = Math.max(0, this.shieldTimer - dt);
    if (this.slowTimer > 0) this.slowTimer = Math.max(0, this.slowTimer - dt);
    if (this.iceSlipTimer > 0) this.iceSlipTimer = Math.max(0, this.iceSlipTimer - dt);
    if (this.magnetTimer > 0) this.magnetTimer = Math.max(0, this.magnetTimer - dt);
    if (this.boostPadCooldown > 0) this.boostPadCooldown = Math.max(0, this.boostPadCooldown - dt);
    if (this.cameraShake > 0) this.cameraShake = Math.max(0, this.cameraShake - dt * 2.4);

    if (canDrive && input.resetKart) {
      this.resetToTrackCenter();
    }

    const throttle = canDrive ? input.throttle : 0;
    const rawSteer = canDrive ? input.steer : 0;
    this.smoothSteer = THREE.MathUtils.lerp(this.smoothSteer, rawSteer, Math.min(1, dt * 12));
    const steer = this.smoothSteer;
    const wantDrift = canDrive && input.drift;

    const maxSpeed = this.getMaxSpeed();

    // Acceleration / Braking / Reverse / Friction
    if (throttle > 0) {
      this.speed += this.accelRate * throttle * dt;
      if (this.boostTimer > 0 && this.speed < maxSpeed * 0.94) {
        this.speed += 30 * dt;
      }
    } else if (throttle < 0) {
      if (this.speed > 2) {
        this.speed -= this.brakeRate * dt;
        if (audio && this.index === 0) audio.playBrake();
      } else {
        this.speed += this.accelRate * 0.78 * throttle * dt;
      }
    } else {
      if (Math.abs(this.speed) < this.friction * dt) {
        this.speed = 0;
      } else {
        this.speed -= Math.sign(this.speed) * this.friction * dt;
      }
    }

    if (this.speed > maxSpeed) {
      this.speed = THREE.MathUtils.lerp(this.speed, maxSpeed, Math.min(1, dt * 4));
    }
    if (this.speed < this.reverseMax) {
      this.speed = this.reverseMax;
    }

    // Easier, more forgiving Drifting logic
    if (wantDrift && this.speed > 11 && (this.isDrifting || Math.abs(rawSteer) > 0.08)) {
      if (!this.isDrifting) {
        this.isDrifting = true;
        this.driftDir = Math.sign(rawSteer) || 1;
        this.driftCharge = 0;
      }
      this.driftCharge += dt;
      this.boostMeter = Math.min(100, this.boostMeter + dt * 42);
      if (audio && Math.random() < 0.25) audio.playDrift();
    } else if (this.isDrifting) {
      // Forgiving 0.45s mini-turbo threshold!
      if (this.driftCharge >= 0.45) {
        const power = this.driftCharge >= 1.1 ? 13.5 : 10.5;
        this.applyBoost(1.2, power);
        this.setNotification('🔥 DRIFT MINI-TURBO!');
        if (audio) audio.playBoost();
        if (effects) effects.spawnBurst(this.position.x, this.position.y + 0.4, this.position.z, 0xffa62b, 10, 7);
      }
      this.isDrifting = false;
      this.driftDir = 0;
      this.driftCharge = 0;
    }

    // Steering with speed-proportional authority + handling stat + ice slip
    const speedFactor = THREE.MathUtils.clamp(Math.abs(this.speed) / 11, 0.35, 1.0);
    const reverseSign = this.speed >= -0.5 ? 1 : -1;
    const iceFactor = this.iceSlipTimer > 0 ? 0.48 : 1.0;
    let turnRate = 2.4 * this.handlingMultiplier * steer * speedFactor * reverseSign * iceFactor;

    if (this.isDrifting) {
      turnRate = (this.driftDir * 1.3 + steer * 1.1) * this.handlingMultiplier * speedFactor * iceFactor;
    }

    if (Math.abs(this.speed) > 0.5) {
      this.yaw += turnRate * dt;
    }

    // Closest track sample for elevation & optional gentle steering assist
    const info = this.track.getClosestTrackInfo(this.position, this._trackQuery);

    // Subtle track-following assist when steering is neutral & moving forward
    if (this.steeringAssist && canDrive && this.speed > 10 && Math.abs(rawSteer) < 0.05 && !this.isDrifting) {
      const trackYaw = Math.atan2(info.tangent.x, info.tangent.z);
      let diff = trackYaw - this.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) < 0.75) {
        this.yaw += diff * Math.min(1, dt * 1.45);
      }
    }

    // Momentum & lateral grip
    const forwardX = Math.sin(this.yaw);
    const forwardZ = Math.cos(this.yaw);
    const desiredVx = forwardX * this.speed;
    const desiredVz = forwardZ * this.speed;

    const grip = this.iceSlipTimer > 0 ? 2.6 : this.isDrifting ? 5.4 : 12.0;
    this.velocity.x = THREE.MathUtils.lerp(this.velocity.x, desiredVx, Math.min(1, dt * grip));
    this.velocity.z = THREE.MathUtils.lerp(this.velocity.z, desiredVz, Math.min(1, dt * grip));

    this.position.x += this.velocity.x * dt;
    this.position.z += this.velocity.z * dt;

    const nextInfo = this.track.getClosestTrackInfo(this.position, this._trackQuery);
    this.position.y = THREE.MathUtils.lerp(this.position.y, nextInfo.groundY + 0.05, Math.min(1, dt * 18));
    this.trackT = nextInfo.t;

    // Check Boost Pads
    if (this.boostPadCooldown <= 0) {
      for (let i = 0; i < this.track.boostPads.length; i++) {
        const pad = this.track.boostPads[i];
        const dx = this.position.x - pad.position.x;
        const dz = this.position.z - pad.position.z;
        if (dx * dx + dz * dz < pad.radius * pad.radius) {
          this.applyBoost(1.5, 15);
          this.boostPadCooldown = 0.9;
          this.setNotification('⚡ BOOST PAD!');
          if (audio) audio.playBoost();
          if (effects) effects.spawnBurst(this.position.x, this.position.y + 0.5, this.position.z, 0x3bf0ff, 12, 8);
          break;
        }
      }
    }

    // Check Ice Patches
    for (let i = 0; i < this.track.icePatches.length; i++) {
      const ice = this.track.icePatches[i];
      const dx = this.position.x - ice.position.x;
      const dz = this.position.z - ice.position.z;
      if (dx * dx + dz * dz < ice.radius * ice.radius) {
        if (this.iceSlipTimer <= 0.1) {
          this.setNotification('🧊 SLIPPERY ICE PATCH!');
        }
        this.iceSlipTimer = 0.45;
        break;
      }
    }

    // Sync mesh transform & kart visuals
    this.mesh.position.copy(this.position);
    this.mesh.rotation.set(0, this.yaw, 0);
    this.kart.updateVisuals(dt, {
      speed: this.speed,
      steerInput: steer,
      driftDir: this.isDrifting ? this.driftDir : 0,
      isBoosting: this.boostTimer > 0,
      hasShield: this.shieldTimer > 0,
      time,
      maxSpeed: this.baseMaxSpeed,
    });

    if (effects && Math.abs(this.speed) > 4) {
      this._exhaustAccum += dt;
      if (effects.spawnExhaust(this, this._exhaustAccum)) {
        this._exhaustAccum = 0;
      }
    }
  }
}
