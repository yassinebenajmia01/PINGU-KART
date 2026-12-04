import * as THREE from 'three';

/**
 * KPS Challenge ("Le pingouin prend la page !"):
 * Bridges Three.js 3D world state with real interactive HTML elements
 * (<div> obstacle/gate zones, <span> fish collectibles, <ul>/<li> checkpoints,
 * <progress> boost meters, <button> power-up controls, <p> live race feed).
 */
export class DomGameplayBridge {
  constructor({ track, collectibles, powerups, audio, effects }) {
    this.track = track;
    this.collectibles = collectibles;
    this.powerups = powerups;
    this.audio = audio;
    this.effects = effects;

    this.rootLayer = document.getElementById('dom-gameplay-layer');
    this.viewports = [
      document.getElementById('p1-dom-viewport'),
      document.getElementById('p2-dom-viewport'),
    ];

    this.enabled = true;
    this.isSplitScreen = true;
    this._projVec = new THREE.Vector3();
    this._kartProjVec = new THREE.Vector3();

    this.playerDomState = [
      this._createViewportPool(0),
      this._createViewportPool(1),
    ];
  }

  rebuildForTrack(track, collectibles, powerups) {
    this.track = track;
    this.collectibles = collectibles;
    this.powerups = powerups;
    this.playerDomState = [
      this._createViewportPool(0),
      this._createViewportPool(1),
    ];
  }

  _createViewportPool(playerIndex) {
    const container = this.viewports[playerIndex];
    container.innerHTML = '';

    // 1. HTML <span> Fish Collectible Elements (1:1 mapped to 3D fish)
    const fishTokens = this.collectibles.items.map((item) => {
      const span = document.createElement('span');
      span.className = 'dom-fish-token hidden';
      span.dataset.fishId = item.id;
      span.textContent = '🐟 +1';
      span.title = 'Drive through or click HTML <span> fish to collect!';
      span.addEventListener('click', () => {
        if (!this._activePlayers || !this._activePlayers[playerIndex]) return;
        const player = this._activePlayers[playerIndex];
        if (this.collectibles.collectItem(item, player, this.effects, this.audio)) {
          span.classList.add('dom-fish-token--collected');
        }
      });
      container.appendChild(span);
      return { item, el: span };
    });

    // 2. HTML <div> Gate & Hazard Zones
    const gateZones = [];

    this.track.checkpoints.forEach((cp, idx) => {
      const div = document.createElement('div');
      div.className = `dom-obstacle-zone ${cp.isFinish ? 'dom-obstacle-zone--finish' : 'dom-obstacle-zone--checkpoint'} hidden`;
      div.textContent = cp.isFinish ? '🏁 FINISH GATE' : `⛩️ ${cp.label}`;
      container.appendChild(div);
      gateZones.push({
        type: 'checkpoint',
        cpIndex: idx,
        worldPos: cp.position.clone().add(new THREE.Vector3(0, 4.2, 0)),
        el: div,
        maxDist: 75,
      });
    });

    this.track.boostPads.forEach((pad) => {
      const div = document.createElement('div');
      div.className = 'dom-obstacle-zone dom-obstacle-zone--boost hidden';
      div.textContent = '⚡ BOOST ZONE';
      container.appendChild(div);
      gateZones.push({
        type: 'boost',
        worldPos: pad.position.clone().add(new THREE.Vector3(0, 1.5, 0)),
        el: div,
        maxDist: 55,
      });
    });

    this.track.icePatches.forEach((ice) => {
      const div = document.createElement('div');
      div.className = 'dom-obstacle-zone dom-obstacle-zone--ice hidden';
      div.textContent = '🧊 ICE ZONE';
      container.appendChild(div);
      gateZones.push({
        type: 'ice',
        worldPos: ice.position.clone().add(new THREE.Vector3(0, 1.4, 0)),
        el: div,
        maxDist: 55,
      });
    });

    // 3. Random Interactive HTML <div> Pop-Up (Snowdrift Hazard OR Golden Bonus Ring!)
    const randomDomObj = document.createElement('div');
    randomDomObj.className = 'dom-snow-hazard hidden';
    container.appendChild(randomDomObj);

    const hazardState = {
      el: randomDomObj,
      kind: 'snowdrift', // 'snowdrift' | 'bonus' | 'boost'
      active: false,
      timer: 5 + playerIndex * 3,
      xPct: 50,
      yPct: 58,
      cooldown: 0,
    };

    randomDomObj.addEventListener('click', () => {
      if (!hazardState.active) return;
      hazardState.active = false;
      hazardState.timer = 9 + Math.random() * 5;
      randomDomObj.classList.add('hidden');
      const player = this._activePlayers && this._activePlayers[playerIndex];
      if (!player) return;

      if (hazardState.kind === 'bonus') {
        player.addFish(2);
        player.setNotification('🌟 Grabbed Golden DOM Fish (+2)!');
        if (this.audio) this.audio.playFishCollect();
      } else if (hazardState.kind === 'boost') {
        player.applyBoost(1.5, 13);
        player.setNotification('⚡ DOM Turbo Ring Activated!');
        if (this.audio) this.audio.playBoost();
      } else {
        player.boostMeter = Math.min(100, player.boostMeter + 18);
        player.setNotification('✨ Cleared DOM Snowdrift! +18% Boost');
        if (this.audio) this.audio.playFishCollect();
      }
    });

    return { fishTokens, gateZones, hazardState };
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) {
      this.rootLayer.classList.add('hidden');
    }
  }

  configureMode(isSplitScreen) {
    this.isSplitScreen = isSplitScreen;
    if (!this.enabled) {
      this.rootLayer.classList.add('hidden');
      return;
    }
    this.rootLayer.classList.remove('hidden');

    if (isSplitScreen) {
      this.viewports[0].classList.remove('dom-viewport--solo');
      this.viewports[1].classList.remove('hidden');
    } else {
      this.viewports[0].classList.add('dom-viewport--solo');
      this.viewports[1].classList.add('hidden');
    }
  }

  triggerCheckpointPulse(playerIndex, cpIndex) {
    const pool = this.playerDomState[playerIndex];
    if (!pool) return;
    const zone = pool.gateZones.find((z) => z.type === 'checkpoint' && z.cpIndex === cpIndex);
    if (!zone) return;
    zone.el.classList.remove('dom-obstacle-zone--triggered');
    void zone.el.offsetWidth;
    zone.el.classList.add('dom-obstacle-zone--triggered');
  }

  reset() {
    this.playerDomState.forEach((pool, idx) => {
      pool.hazardState.active = false;
      pool.hazardState.timer = 6 + idx * 3;
      pool.hazardState.el.classList.add('hidden');
    });
  }

  _projectToViewport(worldPos, camera, vpWidth, vpHeight, maxDist) {
    const dist = camera.position.distanceTo(worldPos);
    if (dist > maxDist) return null;

    this._projVec.copy(worldPos).project(camera);
    if (this._projVec.z < -1 || this._projVec.z > 1) return null;
    if (Math.abs(this._projVec.x) > 1.05 || Math.abs(this._projVec.y) > 1.05) return null;

    const x = (this._projVec.x * 0.5 + 0.5) * vpWidth;
    const y = (-this._projVec.y * 0.5 + 0.5) * vpHeight;
    const scale = THREE.MathUtils.clamp(1.25 - dist / maxDist, 0.62, 1.15);
    return { x, y, scale, dist };
  }

  update(dt, players, cameras, canDrive) {
    this._activePlayers = players;
    if (!this.enabled) return;

    const totalW = window.innerWidth;
    const totalH = window.innerHeight;
    const vpW = this.isSplitScreen ? totalW * 0.5 : totalW;
    const vpH = totalH;

    for (let i = 0; i < players.length; i++) {
      const player = players[i];
      const camera = cameras[i];
      const pool = this.playerDomState[i];
      if (!player || !camera || !pool) continue;

      for (let f = 0; f < pool.fishTokens.length; f++) {
        const entry = pool.fishTokens[f];
        if (!entry.item.active) {
          entry.el.classList.add('hidden');
          continue;
        }
        const screen = this._projectToViewport(entry.item.position, camera, vpW, vpH, 52);
        if (!screen) {
          entry.el.classList.add('hidden');
        } else {
          entry.el.classList.remove('hidden', 'dom-fish-token--collected');
          entry.el.style.left = `${screen.x.toFixed(1)}px`;
          entry.el.style.top = `${(screen.y - 26).toFixed(1)}px`;
          entry.el.style.transform = `translate(-50%, -50%) scale(${screen.scale.toFixed(2)})`;
        }
      }

      for (let g = 0; g < pool.gateZones.length; g++) {
        const zone = pool.gateZones[g];
        const screen = this._projectToViewport(zone.worldPos, camera, vpW, vpH, zone.maxDist);
        if (!screen) {
          zone.el.classList.add('hidden');
        } else {
          zone.el.classList.remove('hidden');
          zone.el.style.left = `${screen.x.toFixed(1)}px`;
          zone.el.style.top = `${screen.y.toFixed(1)}px`;
          zone.el.style.opacity = String(THREE.MathUtils.clamp(1.2 - screen.dist / zone.maxDist, 0.25, 0.95));
        }
      }

      // Random HTML DOM Surprise Logic
      const hz = pool.hazardState;
      if (!canDrive) {
        hz.el.classList.add('hidden');
        continue;
      }

      if (hz.cooldown > 0) hz.cooldown -= dt;

      if (!hz.active) {
        hz.timer -= dt;
        if (hz.timer <= 0) {
          hz.active = true;
          const roll = Math.random();
          hz.kind = roll < 0.4 ? 'snowdrift' : roll < 0.72 ? 'bonus' : 'boost';
          hz.el.className = 'dom-snow-hazard';
          if (hz.kind === 'bonus') {
            hz.el.classList.add('dom-snow-hazard--bonus');
            hz.el.textContent = '🐟 GOLDEN DOM FISH! (DRIVE / CLICK +2)';
          } else if (hz.kind === 'boost') {
            hz.el.classList.add('dom-snow-hazard--boost');
            hz.el.textContent = '⚡ DOM TURBO RING! (DRIVE / CLICK)';
          } else {
            hz.el.textContent = '❄️ DOM SNOWDRIFT (CLICK TO CLEAR!)';
          }

          hz.xPct = 28 + Math.random() * 44;
          hz.yPct = 54 + Math.random() * 14;
          hz.el.style.left = `${hz.xPct}%`;
          hz.el.style.top = `${hz.yPct}%`;
          hz.el.style.transform = 'translate(-50%, -50%)';
          hz.timer = 7.5;
        }
      } else {
        hz.timer -= dt;
        if (hz.timer <= 0) {
          hz.active = false;
          hz.timer = 9 + Math.random() * 6;
          hz.el.classList.add('hidden');
        } else if (hz.cooldown <= 0 && Math.abs(player.speed) > 8) {
          this._kartProjVec.copy(player.position).add(new THREE.Vector3(0, 0.9, 0)).project(camera);
          const kartX = (this._kartProjVec.x * 0.5 + 0.5) * vpW;
          const kartY = (-this._kartProjVec.y * 0.5 + 0.5) * vpH;
          const hzX = (hz.xPct / 100) * vpW;
          const hzY = (hz.yPct / 100) * vpH;

          if (Math.abs(kartX - hzX) < 62 && Math.abs(kartY - hzY) < 46) {
            hz.active = false;
            hz.cooldown = 2.5;
            hz.timer = 10 + Math.random() * 5;
            hz.el.classList.add('hidden');

            if (hz.kind === 'bonus') {
              player.addFish(2);
              player.setNotification('🐟 Drove into Golden DOM Fish (+2)!');
              if (this.audio) this.audio.playFishCollect();
            } else if (hz.kind === 'boost') {
              player.applyBoost(1.5, 13);
              player.setNotification('⚡ Drove through DOM Turbo Ring!');
              if (this.audio) this.audio.playBoost();
            } else if (player.shieldTimer > 0) {
              player.setNotification('🛡️ Shield smashed HTML Snowdrift!');
            } else {
              player.iceSlipTimer = 0.6;
              player.speed *= 0.85;
              player.setNotification('❄️ HIT DOM SNOWDRIFT! (Click to clear next time!)');
              if (this.audio) this.audio.playCollision(0.45);
            }
          }
        }
      }
    }
  }
}
