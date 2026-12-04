/**
 * Handles track boundary containment, wall-slide assist, multi-kart collisions,
 * jump ramps, jumpable hurdles, and moving obstacle collisions.
 */
export class CollisionSystem {
  constructor(track, obstacles = []) {
    this.track = track;
    this.obstacles = obstacles;
    this._query = {};
  }

  update(dt, racers, effects, audio) {
    const maxLateral = this.track.halfWidth + 0.55;

    for (let i = 0; i < racers.length; i++) {
      const p = racers[i];

      // 1. Track Boundaries + Wall-Slide Assist
      const info = this.track.getClosestTrackInfo(p.position, this._query);
      if (Math.abs(info.lateral) > maxLateral) {
        const sign = Math.sign(info.lateral);
        const clamped = sign * maxLateral;
        p.position.x = info.point.x + info.right.x * clamped;
        p.position.z = info.point.z + info.right.z * clamped;

        const outDot = p.velocity.x * info.right.x * sign + p.velocity.z * info.right.z * sign;
        if (outDot > 0) {
          p.velocity.x -= info.right.x * sign * outDot * 1.15;
          p.velocity.z -= info.right.z * sign * outDot * 1.15;
          p.speed *= 0.92;

          const trackYaw = Math.atan2(info.tangent.x, info.tangent.z);
          let yawDiff = trackYaw - p.yaw;
          while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
          while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
          p.yaw += yawDiff * Math.min(1, dt * 6.5);

          if (outDot > 9 && !p.isAI) {
            p.cameraShake = Math.max(p.cameraShake, 0.3);
            if (audio) audio.playCollision(0.35);
            if (effects) effects.spawnBurst(p.position.x, p.position.y + 0.6, p.position.z, 0xffffff, 6, 5);
          }
        }
      }

      // 2. Jump Ramps
      if (p.rampCooldown <= 0 && p.speed > 10) {
        for (let r = 0; r < this.track.ramps.length; r++) {
          const ramp = this.track.ramps[r];
          const dx = p.position.x - ramp.position.x;
          const dz = p.position.z - ramp.position.z;
          if (dx * dx + dz * dz < ramp.radius * ramp.radius) {
            p.jumpVy = Math.max(p.jumpVy, ramp.launchVy);
            p.rampCooldown = 1.0;
            p.applyBoost(0.9, 9);
            p.setNotification('🚀 BIG RAMP AIR!');
            if (audio && !p.isAI) audio.playJump();
            if (effects) effects.spawnBurst(p.position.x, p.position.y + 0.4, p.position.z, 0xffd13b, 10, 7);
            break;
          }
        }
      }

      // 3. Jumpable Low Hurdles (cleared if jumping high enough!)
      if (p.hurdleCooldown <= 0) {
        for (let h = 0; h < this.track.hurdles.length; h++) {
          const hurdle = this.track.hurdles[h];
          const dx = p.position.x - hurdle.position.x;
          const dz = p.position.z - hurdle.position.z;
          if (dx * dx + dz * dz < hurdle.radius * hurdle.radius) {
            if (p.jumpHeight >= hurdle.height) {
              p.hurdleCooldown = 0.8;
              p.applyBoost(0.65, 6);
              p.setNotification('🦘 CLEAN HURDLE JUMP! +BOOST');
            } else if (p.shieldTimer > 0) {
              p.hurdleCooldown = 0.8;
              p.setNotification('🛡️ SHIELD SMASHED HURDLE!');
            } else {
              p.hurdleCooldown = 0.9;
              p.speed *= 0.48;
              p.cameraShake = Math.max(p.cameraShake, 0.55);
              p.setNotification('💥 HIT HURDLE! JUMP OVER IT!');
              if (audio && !p.isAI) audio.playCollision(0.7);
              if (effects) effects.spawnBurst(p.position.x, p.position.y + 0.7, p.position.z, 0xff8c1a, 10, 7);
            }
            break;
          }
        }
      }
    }

    // 4. Kart-to-Kart Collisions (all racers)
    for (let i = 0; i < racers.length; i++) {
      for (let j = i + 1; j < racers.length; j++) {
        const a = racers[i];
        const b = racers[j];
        if (Math.abs(a.jumpHeight - b.jumpHeight) > 1.3) continue;

        const dx = b.position.x - a.position.x;
        const dz = b.position.z - a.position.z;
        const minDist = a.radius + b.radius;
        const distSq = dx * dx + dz * dz;

        if (distSq > 0.0001 && distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const nz = dz / dist;
          const overlap = (minDist - dist) * 0.52;

          a.position.x -= nx * overlap;
          a.position.z -= nz * overlap;
          b.position.x += nx * overlap;
          b.position.z += nz * overlap;

          const relVx = b.velocity.x - a.velocity.x;
          const relVz = b.velocity.z - a.velocity.z;
          const sepVel = relVx * nx + relVz * nz;

          if (sepVel < 0) {
            const impulse = -sepVel * 0.85 + 4.5;
            a.velocity.x -= nx * impulse * (b.weight / (a.weight + b.weight)) * 2;
            a.velocity.z -= nz * impulse * (b.weight / (a.weight + b.weight)) * 2;
            b.velocity.x += nx * impulse * (a.weight / (a.weight + b.weight)) * 2;
            b.velocity.z += nz * impulse * (a.weight / (a.weight + b.weight)) * 2;

            a.speed *= 0.92;
            b.speed *= 0.92;
            a.cameraShake = Math.max(a.cameraShake, 0.45);
            b.cameraShake = Math.max(b.cameraShake, 0.45);

            if (audio && (!a.isAI || !b.isAI)) audio.playCollision(0.75);
            if (effects) {
              const mx = (a.position.x + b.position.x) * 0.5;
              const my = (a.position.y + b.position.y) * 0.5 + 0.8;
              const mz = (a.position.z + b.position.z) * 0.5;
              effects.spawnBurst(mx, my, mz, 0xffffff, 8, 6);
            }
          }
        }
      }
    }

    // 5. Moving Obstacles
    for (let o = 0; o < this.obstacles.length; o++) {
      const obs = this.obstacles[o];
      if (obs.hitCooldown > 0) obs.hitCooldown = Math.max(0, obs.hitCooldown - dt);

      for (let i = 0; i < racers.length; i++) {
        const p = racers[i];
        if (p.jumpHeight > 1.4) continue;
        const dx = p.position.x - obs.position.x;
        const dz = p.position.z - obs.position.z;
        const minDist = p.radius + obs.radius;
        const distSq = dx * dx + dz * dz;

        if (distSq > 0.0001 && distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const nz = dz / dist;
          const push = minDist - dist;
          p.position.x += nx * push;
          p.position.z += nz * push;
          p.velocity.x = nx * 12;
          p.velocity.z = nz * 12;
          p.speed *= p.shieldTimer > 0 ? 0.85 : 0.55;
          p.cameraShake = Math.max(p.cameraShake, 0.55);

          if (obs.hitCooldown <= 0) {
            obs.hitCooldown = 0.7;
            p.setNotification('💥 BONK! OBSTACLE HIT!');
            if (audio && !p.isAI) audio.playCollision(0.85);
            if (effects) effects.spawnBurst(obs.position.x, obs.position.y + 1.2, obs.position.z, 0xffd13b, 14, 9);
          }
        }
      }
    }
  }
}
