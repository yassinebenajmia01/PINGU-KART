import * as THREE from 'three';
import { getRacerDef } from './racersData.js';
import { createRacerKartModel } from './racerModel3d.js';

export class RacerKart {
  constructor(index, racerId, track, { isAI = false, customName = null } = {}) {
    this.index = index;
    this.isAI = isAI;
    this.racerDef = getRacerDef(racerId);
    this.racerId = this.racerDef.id;
    this.name = customName || this.racerDef.name;
    this.color = this.racerDef.color;
    this.track = track;

    this.kart = createRacerKartModel(this.racerId);
    this.mesh = this.kart.mesh;

    // Physics
    this.position = new THREE.Vector3();
    this.velocity = new THREE.Vector3();
    this.yaw = 0;
    this.speed = 0;
    this.radius = 1.42;
    this.smoothSteer = 0;
    this.steeringAssist = true;

    // Jump / Vertical Physics
    this.jumpHeight = 0;
    this.jumpVy = 0;
    this.rampCooldown = 0;
    this.hurdleCooldown = 0;

    // Stats
    const stats = this.racerDef.stats;
    this.baseMaxSpeed = 42 * stats.speed;
    this.accelRate = 36 * stats.accel;
    this.brakeRate = 52;
    this.reverseMax = -16;
    this.friction = 14;
    this.handlingMultiplier = stats.handling;
    this.weight = stats.weight;

    // Drift & Boost
    this.isDrifting = false;
    this.driftDir = 0;
    this.driftCharge = 0;
    this.boostTimer = 0;
    this.boostExtraSpeed = 0;
    this.boostMeter = 0;

    // Status Effects
    this.shieldTimer = 0;
    this.slowTimer = 0;
    this.spinoutTimer = 0;
    this.spinAngle = 0;
    this.rocketTimer = 0;
    this.cameraShake = 0;
    this.boostPadCooldown = 0;

    // Race Progress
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
    this.gpPoints = 0;

    // AI personality
    this.aiLaneOffset = ((index % 3) - 1) * 2.6;
    this.aiSkillFactor = 0.87 + (index % 4) * 0.038;
    this.aiPowerupTimer = 1.5 + Math.random() * 2.5;
    this.aiTargetVec = new THREE.Vector3();

    this.notificationText = '';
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

    this.jumpHeight = 0;
    this.jumpVy = 0;
    this.rampCooldown = 0;
    this.hurdleCooldown = 0;

    this.isDrifting = false;
    this.driftDir = 0;
    this.driftCharge = 0;
    this.boostTimer = 0;
    this.boostExtraSpeed = 0;
    this.boostMeter = 0;

    this.shieldTimer = 0;
    this.slowTimer = 0;
    this.spinoutTimer = 0;
    this.spinAngle = 0;
    this.rocketTimer = 0;
    this.cameraShake = 0;
    this.boostPadCooldown = 0;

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
    this.setNotification(`${this.racerDef.name} ready!`);

    this.mesh.position.copy(this.position);
    this.mesh.rotation.set(0, this.yaw, 0);
  }

  resetToTrackCenter() {
    const info = this.track.getClosestTrackInfo(this.position, this._trackQuery);
    this.position.set(info.point.x, info.groundY + 0.08, info.point.z);
    this.yaw = Math.atan2(info.tangent.x, info.tangent.z);
    this.velocity.set(0, 0, 0);
    this.speed = Math.max(8, this.speed * 0.5);
    this.jumpHeight = 0;
    this.jumpVy = 0;
    this.isDrifting = false;
    this.setNotification('🔄 Back on track!', 1.5);
  }

  setNotification(text, duration = 2.2) {
    this.notificationText = text;
    this.notificationTimer = duration;
  }

  triggerJump(vy = 9.8) {
    if (this.jumpHeight <= 0.05 && this.jumpVy <= 0.5) {
      this.jumpVy = vy;
      return true;
    }
    return false;
  }

  applyBoost(duration = 1.5, extraSpeed = 14) {
    this.boostTimer = Math.max(this.boostTimer, duration);
    this.boostExtraSpeed = Math.max(this.boostExtraSpeed, extraSpeed);
  }

  activateRocket(duration = 2.6) {
    this.rocketTimer = Math.max(this.rocketTimer, duration);
    this.applyBoost(duration, 21);
    this.activateShield(duration);
  }

  activateShield(duration = 6.0) {
    this.shieldTimer = Math.max(this.shieldTimer, duration);
  }

  applySnowballHit(duration = 2.0) {
    if (this.shieldTimer > 0) return false;
    this.slowTimer = Math.max(this.slowTimer, duration);
    this.speed *= 0.52;
    this.cameraShake = Math.max(this.cameraShake, 0.7);
    return true;
  }

  applySpinout(duration = 1.25) {
    if (this.shieldTimer > 0) return false;
    this.spinoutTimer = Math.max(this.spinoutTimer, duration);
    this.speed *= 0.42;
    this.cameraShake = Math.max(this.cameraShake, 0.85);
    return true;
  }

  getMaxSpeed() {
    let max = this.baseMaxSpeed;
    if (this.isAI) max *= this.aiSkillFactor;
    if (this.boostTimer > 0) max += this.boostExtraSpeed;
    if (this.slowTimer > 0 || this.spinoutTimer > 0) max *= 0.55;
    return max;
  }

  computeAiInput(dt, allRacers) {
    // Look ahead along the track spline
    const lookAheadT = (this.trackT + 0.042) % 1;
    const sample = this.track.getSampleAt(lookAheadT);

    // Dynamically adjust lane to dodge nearby hurdles or trailing opponent
    let lane = this.aiLaneOffset;
    for (let i = 0; i < this.track.hurdles.length; i++) {
      const h = this.track.hurdles[i];
      const dx = h.position.x - this.position.x;
      const dz = h.position.z - this.position.z;
      if (dx * dx + dz * dz < 140) {
        this.triggerJump(9.8);
      }
    }

    this.aiTargetVec.copy(sample.point).addScaledVector(sample.right, lane);
    const toTargetX = this.aiTargetVec.x - this.position.x;
    const toTargetZ = this.aiTargetVec.z - this.position.z;
    const targetYaw = Math.atan2(toTargetX, toTargetZ);

    let angleDiff = targetYaw - this.yaw;
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

    const steer = THREE.MathUtils.clamp(angleDiff * 2.1, -1, 1);
    const drift = Math.abs(angleDiff) > 0.42 && this.speed > 18;

    let usePowerup = false;
    if (this.heldPowerup) {
      this.aiPowerupTimer -= dt;
      if (this.aiPowerupTimer <= 0) {
        usePowerup = true;
        this.aiPowerupTimer = 2.0 + Math.random() * 2.5;
      }
    }

    return {
      throttle: 1,
      steer,
      drift,
      jumpJustPressed: false,
      usePowerup,
      resetKart: false,
    };
  }

  update(dt, time, input, canDrive, effects, audio) {
    if (this.notificationTimer > 0) {
      this.notificationTimer -= dt;
      if (this.notificationTimer <= 0) this.notificationText = '';
    }

    if (this.boostTimer > 0) this.boostTimer = Math.max(0, this.boostTimer - dt);
    if (this.shieldTimer > 0) this.shieldTimer = Math.max(0, this.shieldTimer - dt);
    if (this.slowTimer > 0) this.slowTimer = Math.max(0, this.slowTimer - dt);
    if (this.rocketTimer > 0) this.rocketTimer = Math.max(0, this.rocketTimer - dt);
    if (this.rampCooldown > 0) this.rampCooldown = Math.max(0, this.rampCooldown - dt);
    if (this.hurdleCooldown > 0) this.hurdleCooldown = Math.max(0, this.hurdleCooldown - dt);
    if (this.boostPadCooldown > 0) this.boostPadCooldown = Math.max(0, this.boostPadCooldown - dt);
    if (this.cameraShake > 0) this.cameraShake = Math.max(0, this.cameraShake - dt * 2.4);

    if (this.spinoutTimer > 0) {
      this.spinoutTimer = Math.max(0, this.spinoutTimer - dt);
      this.spinAngle += dt * 14;
    } else {
      this.spinAngle = THREE.MathUtils.lerp(this.spinAngle, 0, Math.min(1, dt * 12));
    }

    if (canDrive && input.resetKart) {
      this.resetToTrackCenter();
    }

    // Jump hop on pressing drift/jump button
    if (canDrive && input.jumpJustPressed) {
      if (this.triggerJump(9.6) && audio && !this.isAI) {
        audio.playJump();
      }
    }

    // Vertical Jump & Gravity integration
    if (this.jumpHeight > 0 || this.jumpVy !== 0) {
      this.jumpHeight += this.jumpVy * dt;
      this.jumpVy -= 32 * dt;
      if (this.jumpHeight <= 0) {
        this.jumpHeight = 0;
        this.jumpVy = 0;
      }
    }

    const throttle = canDrive ? (this.rocketTimer > 0 ? 1 : input.throttle) : 0;
    const rawSteer = canDrive ? input.steer : 0;
    this.smoothSteer = THREE.MathUtils.lerp(this.smoothSteer, rawSteer, Math.min(1, dt * 12));
    const steer = this.smoothSteer;
    const wantDrift = canDrive && input.drift && this.jumpHeight < 0.35;

    const maxSpeed = this.getMaxSpeed();

    // Acceleration / Braking / Reverse / Friction
    if (throttle > 0) {
      this.speed += this.accelRate * throttle * dt;
      if (this.boostTimer > 0 && this.speed < maxSpeed * 0.95) {
        this.speed += 32 * dt;
      }
    } else if (throttle < 0) {
      if (this.speed > 2) {
        this.speed -= this.brakeRate * dt;
        if (audio && !this.isAI && this.index === 0) audio.playBrake();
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

    // Drifting with Mini-Turbo boost
    if (wantDrift && this.speed > 12 && (this.isDrifting || Math.abs(rawSteer) > 0.08)) {
      if (!this.isDrifting) {
        this.isDrifting = true;
        this.driftDir = Math.sign(rawSteer) || 1;
        this.driftCharge = 0;
      }
      this.driftCharge += dt;
      this.boostMeter = Math.min(100, this.boostMeter + dt * 45);
      if (audio && !this.isAI && Math.random() < 0.22) audio.playDrift();
    } else if (this.isDrifting) {
      if (this.driftCharge >= 0.45) {
        const power = this.driftCharge >= 1.1 ? 14 : 11;
        this.applyBoost(1.25, power);
        this.setNotification('🔥 DRIFT MINI-TURBO!');
        if (audio && !this.isAI) audio.playBoost();
        if (effects) effects.spawnBurst(this.position.x, this.position.y + 0.4, this.position.z, 0xffa62b, 10, 7);
      }
      this.isDrifting = false;
      this.driftDir = 0;
      this.driftCharge = 0;
    }

    // Steering + Rocket track auto-guidance
    const speedFactor = THREE.MathUtils.clamp(Math.abs(this.speed) / 11, 0.35, 1.0);
    const reverseSign = this.speed >= -0.5 ? 1 : -1;
    let turnRate = 2.4 * this.handlingMultiplier * steer * speedFactor * reverseSign;
    if (this.isDrifting) {
      turnRate = (this.driftDir * 1.3 + steer * 1.1) * this.handlingMultiplier * speedFactor;
    }
    if (Math.abs(this.speed) > 0.5) {
      this.yaw += turnRate * dt;
    }

    const info = this.track.getClosestTrackInfo(this.position, this._trackQuery);

    // Rocket autopilot gentle steering + optional easy steering assist
    if (this.rocketTimer > 0 || (this.steeringAssist && !this.isAI && canDrive && this.speed > 10 && Math.abs(rawSteer) < 0.05 && !this.isDrifting)) {
      const lookSample = this.track.getSampleAt((info.t + 0.035) % 1);
      const trackYaw = Math.atan2(lookSample.tangent.x, lookSample.tangent.z);
      let diff = trackYaw - this.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const gain = this.rocketTimer > 0 ? 5.5 : 1.35;
      if (this.rocketTimer > 0 || Math.abs(diff) < 0.75) {
        this.yaw += diff * Math.min(1, dt * gain);
      }
    }

    // Momentum & lateral grip
    const forwardX = Math.sin(this.yaw);
    const forwardZ = Math.cos(this.yaw);
    const desiredVx = forwardX * this.speed;
    const desiredVz = forwardZ * this.speed;

    const grip = this.isDrifting ? 5.2 : 12.0;
    this.velocity.x = THREE.MathUtils.lerp(this.velocity.x, desiredVx, Math.min(1, dt * grip));
    this.velocity.z = THREE.MathUtils.lerp(this.velocity.z, desiredVz, Math.min(1, dt * grip));

    this.position.x += this.velocity.x * dt;
    this.position.z += this.velocity.z * dt;

    const nextInfo = this.track.getClosestTrackInfo(this.position, this._trackQuery);
    this.position.y = THREE.MathUtils.lerp(this.position.y, nextInfo.groundY + 0.05, Math.min(1, dt * 18));
    this.trackT = nextInfo.t;

    // Boost Pads
    if (this.boostPadCooldown <= 0 && this.jumpHeight < 0.6) {
      for (let i = 0; i < this.track.boostPads.length; i++) {
        const pad = this.track.boostPads[i];
        const dx = this.position.x - pad.position.x;
        const dz = this.position.z - pad.position.z;
        if (dx * dx + dz * dz < pad.radius * pad.radius) {
          this.applyBoost(1.5, 15);
          this.boostPadCooldown = 0.9;
          this.setNotification('⚡ BOOST PAD!');
          if (audio && !this.isAI) audio.playBoost();
          if (effects) effects.spawnBurst(this.position.x, this.position.y + 0.5, this.position.z, 0x3bf0ff, 12, 8);
          break;
        }
      }
    }

    // Sync mesh & character animation
    this.mesh.position.copy(this.position);
    this.mesh.rotation.set(0, this.yaw, 0);
    this.kart.updateVisuals(dt, {
      speed: this.speed,
      steerInput: steer,
      driftDir: this.isDrifting ? this.driftDir : 0,
      isBoosting: this.boostTimer > 0,
      hasShield: this.shieldTimer > 0,
      jumpOffset: this.jumpHeight,
      spinAngle: this.spinAngle,
      time,
    });

    // Exhaust / drift sparks
    if (effects && Math.abs(this.speed) > 4) {
      this._exhaustAccum += dt;
      if (effects.spawnExhaust(this, this._exhaustAccum)) {
        this._exhaustAccum = 0;
      }
    }
  }
}
