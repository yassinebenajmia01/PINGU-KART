import * as THREE from 'three';
import { createHtmlCharacterBody } from './racersData.js';

/**
 * Synchronizes real living HTML elements (<div>, <p>, <ul>/<li>, <button>, <span>)
 * as active character bodies & track gates inside the 3D racing viewports.
 */
export class HtmlRaceLayer {
  constructor({ track, audio }) {
    this.track = track;
    this.audio = audio;

    this.rootLayer = document.getElementById('dom-gameplay-layer');
    this.viewports = [
      document.getElementById('p1-dom-viewport'),
      document.getElementById('p2-dom-viewport'),
    ];

    this.enabled = true;
    this.isSplitScreen = false;
    this._projVec = new THREE.Vector3();
    this.pools = [[], []];
    this.gatePools = [[], []];
  }

  rebuild(track, racers) {
    this.track = track;
    [0, 1].forEach((vpIdx) => {
      const container = this.viewports[vpIdx];
      container.innerHTML = '';
      this.pools[vpIdx] = [];
      this.gatePools[vpIdx] = [];

      // 1. Living HTML Character Bodies for each racer in the race
      racers.forEach((racer) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'dom-racer-anchor hidden';

        const charBody = createHtmlCharacterBody(racer.racerId, { interactive: true });
        const rankPill = document.createElement('span');
        rankPill.className = 'dom-racer-rank';
        rankPill.textContent = `#${racer.positionRank}`;

        wrapper.appendChild(charBody);
        wrapper.appendChild(rankPill);
        container.appendChild(wrapper);

        this.pools[vpIdx].push({
          racer,
          wrapper,
          charBody,
          rankPill,
        });
      });

      // 2. Track Checkpoints & Finish HTML Gate Markers
      this.track.checkpoints.forEach((cp, cpIdx) => {
        const div = document.createElement('div');
        div.className = `dom-obstacle-zone ${cp.isFinish ? 'dom-obstacle-zone--finish' : 'dom-obstacle-zone--checkpoint'} hidden`;
        div.textContent = cp.isFinish ? '🏁 FINISH' : `⛩️ ${cp.label}`;
        container.appendChild(div);

        this.gatePools[vpIdx].push({
          cpIndex: cpIdx,
          worldPos: cp.position.clone().add(new THREE.Vector3(0, 4.4, 0)),
          el: div,
          maxDist: 75,
        });
      });
    });
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) this.rootLayer.classList.add('hidden');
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
    const gates = this.gatePools[playerIndex];
    if (!gates) return;
    const gate = gates.find((g) => g.cpIndex === cpIndex);
    if (!gate) return;
    gate.el.classList.remove('dom-obstacle-zone--triggered');
    void gate.el.offsetWidth;
    gate.el.classList.add('dom-obstacle-zone--triggered');
  }

  _project(worldPos, camera, vpW, vpH, maxDist) {
    const dist = camera.position.distanceTo(worldPos);
    if (dist > maxDist || dist < 2.2) return null;

    this._projVec.copy(worldPos).project(camera);
    if (this._projVec.z < -1 || this._projVec.z > 1) return null;
    if (Math.abs(this._projVec.x) > 1.02 || Math.abs(this._projVec.y) > 1.02) return null;

    return {
      x: (this._projVec.x * 0.5 + 0.5) * vpW,
      y: (-this._projVec.y * 0.5 + 0.5) * vpH,
      dist,
    };
  }

  update(racers, cameras, isSplitScreen) {
    if (!this.enabled) return;

    const totalW = window.innerWidth;
    const totalH = window.innerHeight;
    const vpW = isSplitScreen ? totalW * 0.5 : totalW;
    const vpH = totalH;
    const activeCameras = isSplitScreen ? 2 : 1;

    for (let vpIdx = 0; vpIdx < activeCameras; vpIdx++) {
      const cam = cameras[vpIdx];
      const pool = this.pools[vpIdx];
      const gates = this.gatePools[vpIdx];
      if (!cam) continue;

      // Update projected HTML character bodies above each kart
      for (let i = 0; i < pool.length; i++) {
        const entry = pool[i];
        const r = entry.racer;
        const headWorld = this._projVec.set(
          r.position.x,
          r.position.y + 2.35 + r.jumpHeight,
          r.position.z
        );
        const dist = cam.position.distanceTo(headWorld);
        if (dist > 62 || dist < 2.5) {
          entry.wrapper.classList.add('hidden');
          continue;
        }

        headWorld.project(cam);
        if (headWorld.z < -1 || headWorld.z > 1 || Math.abs(headWorld.x) > 1.02 || Math.abs(headWorld.y) > 1.02) {
          entry.wrapper.classList.add('hidden');
          continue;
        }

        const sx = (headWorld.x * 0.5 + 0.5) * vpW;
        const sy = (-headWorld.y * 0.5 + 0.5) * vpH;
        const scale = THREE.MathUtils.clamp(1.05 - dist / 65, 0.36, 0.92);

        entry.wrapper.classList.remove('hidden');
        entry.wrapper.style.left = `${sx.toFixed(1)}px`;
        entry.wrapper.style.top = `${sy.toFixed(1)}px`;
        entry.wrapper.style.transform = `translate(-50%, -100%) scale(${scale.toFixed(2)})`;
        entry.rankPill.textContent = `#${r.positionRank}`;

        entry.charBody.classList.toggle('hc--boosting', r.boostTimer > 0);
        entry.charBody.classList.toggle('hc--spinning', r.spinoutTimer > 0);
        entry.charBody.classList.toggle('hc--jumping', r.jumpHeight > 0.25);
      }

      // Update projected HTML track gates
      for (let g = 0; g < gates.length; g++) {
        const gate = gates[g];
        const screen = this._project(gate.worldPos, cam, vpW, vpH, gate.maxDist);
        if (!screen) {
          gate.el.classList.add('hidden');
        } else {
          gate.el.classList.remove('hidden');
          gate.el.style.left = `${screen.x.toFixed(1)}px`;
          gate.el.style.top = `${screen.y.toFixed(1)}px`;
          gate.el.style.opacity = String(THREE.MathUtils.clamp(1.2 - screen.dist / gate.maxDist, 0.25, 0.92));
        }
      }
    }
  }
}
