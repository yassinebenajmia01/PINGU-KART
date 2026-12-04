import { AudioManager } from './audio.js';
import { ControlsManager } from './controls.js';
import { RaceTrack, TRACK_ORDER } from './tracks.js';
import { buildTrackWorld } from './worldBuilder.js';
import { EffectsManager } from './effects.js';
import { PowerUpManager } from './powerups.js';
import { RACER_ROSTER } from './racersData.js';
import { RacerKart } from './racerPhysics.js';
import { CollisionSystem } from './collision.js';
import { RaceManager } from './racing.js';
import { CameraSystem } from './camera.js';
import { GameRenderer } from './renderer.js';
import { HtmlRaceLayer } from './htmlLayer.js';
import { UIManager } from './ui.js';

export class PinguKartGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.state = 'MENU'; // 'MENU' | 'RACING' | 'PAUSED' | 'RESULTS'
    this.mode = 'grandprix';
    this.trackId = 'html_circuit';
    this.gpRoundIndex = 0;
    this.gpScores = {};

    this.rafId = null;
    this.lastTime = performance.now();
    this.elapsedTime = 0;

    this.audio = new AudioManager();
    this.controls = new ControlsManager();
    this.renderer = new GameRenderer(canvas);
    this.cameraSystem = new CameraSystem();

    this.racers = [];
    this.humanRacers = [];
    this.track = null;
    this.scene = null;
    this.roadObstacles = [];
    this.updateEnvironment = null;
    this.effects = null;
    this.powerups = null;
    this.collision = null;
    this.htmlLayer = null;
    this.raceManager = null;

    this.ui = new UIManager({
      onStartMode: (mode, trackId) => this.startMode(mode, trackId),
      onTrackSelected: (trackId) => this.selectTrackPreview(trackId),
      onCharactersUpdated: () => this._rebuildRacers(),
      onSettingsApplied: (s) => this._applySettings(s),
      onPauseToggle: () => this.togglePause(),
      onMuteToggle: () => this.toggleMute(),
      onPowerupClick: (playerIdx) => this._activatePowerupForHuman(playerIdx),
      onNextGrandPrixRace: () => this.nextGrandPrixRace(),
      onRestartRace: () => this.startRaceOnCurrentConfig(),
      onReturnToMenu: () => this.returnToMenu(),
    });

    this.trackId = this.ui.selectedTrack || 'html_circuit';
    this._buildWorld(this.trackId);
    this._rebuildRacers();
    this._applySettings(this.ui.settings);

    this.controls.onPauseToggle = () => {
      if (this.state === 'RACING' || this.state === 'PAUSED') {
        this.togglePause();
      }
    };
    this.controls.onMuteToggle = () => this.toggleMute();
    this.controls.attach();

    this._onResize = this._onResize.bind(this);
    window.addEventListener('resize', this._onResize);
    document.addEventListener('fullscreenchange', this._onResize);
    this._onResize();

    this.startLoop();
  }

  _disposeObject3D(obj) {
    if (!obj) return;
    obj.traverse((child) => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    });
  }

  _buildWorld(trackId) {
    this.trackId = trackId;

    if (this.effects) this.effects.dispose();
    if (this.track) this.track.dispose();
    if (this.scene) this._disposeObject3D(this.scene);

    this.track = new RaceTrack(trackId);
    const built = buildTrackWorld(this.track);
    this.scene = built.scene;
    this.roadObstacles = built.roadObstacles;
    this.updateEnvironment = built.updateEnvironment;

    this.effects = new EffectsManager(this.scene, this.ui.settings.quality);
    this.powerups = new PowerUpManager(this.scene, this.track.mysterySpawns, this.track);
    this.collision = new CollisionSystem(this.track, this.roadObstacles);

    if (!this.htmlLayer) {
      this.htmlLayer = new HtmlRaceLayer({ track: this.track, audio: this.audio });
    }

    this.raceManager = new RaceManager(
      this.track,
      this.audio,
      (standings) => this._handleRaceFinish(standings),
      (racer, cpIndex) => this.htmlLayer.triggerCheckpointPulse(racer.index, cpIndex)
    );
  }

  selectTrackPreview(trackId) {
    if (trackId === this.trackId) return;
    this._buildWorld(trackId);
    this._rebuildRacers();
    this._applySettings(this.ui.settings);
  }

  _rebuildRacers() {
    this.racers.forEach((r) => {
      if (this.scene) this.scene.remove(r.mesh);
      this._disposeObject3D(r.mesh);
    });

    const p1Cfg = this.ui.characters.p1;
    const p2Cfg = this.ui.characters.p2;
    const isMulti = this.mode === 'multiplayer';
    const isTimeTrial = this.mode === 'timetrial';

    const list = [];
    // Slot 0: Human Player 1
    const p1 = new RacerKart(0, p1Cfg.racerId, this.track, {
      isAI: false,
      customName: p1Cfg.name,
    });
    list.push(p1);

    if (!isTimeTrial) {
      if (isMulti) {
        // Slot 1: Human Player 2
        const p2 = new RacerKart(1, p2Cfg.racerId, this.track, {
          isAI: false,
          customName: p2Cfg.name,
        });
        list.push(p2);
      }

      // Fill remaining grid spots up to 6 racers using the 6-racer roster
      const usedIds = new Set(list.map((r) => r.racerId));
      const remainingRoster = RACER_ROSTER.filter((r) => !usedIds.has(r.id));
      let rosterCursor = 0;

      while (list.length < 6) {
        const aiDef = remainingRoster[rosterCursor] || RACER_ROSTER[list.length % RACER_ROSTER.length];
        rosterCursor += 1;
        const ai = new RacerKart(list.length, aiDef.id, this.track, {
          isAI: true,
          customName: aiDef.name,
        });
        list.push(ai);
      }
    }

    this.racers = list;
    this.humanRacers = list.filter((r) => !r.isAI);

    const starts = this.track.getStartTransforms();
    this.racers.forEach((r, idx) => {
      r.steeringAssist = this.ui.settings.steeringAssist !== false;
      r.gpPoints = this.gpScores[r.racerId + '_' + r.index] || 0;
      r.reset(starts[idx % starts.length]);
      this.scene.add(r.mesh);
    });

    this.htmlLayer.rebuild(this.track, this.racers);
  }

  _applySettings(settings) {
    this.audio.setVolumes(settings.musicVolume / 100, settings.sfxVolume / 100);
    this.renderer.applyQuality(settings.quality);
    if (this.effects) this.effects.setQuality(settings.quality);
    this.cameraSystem.setSensitivity(settings.cameraSensitivity / 10);
    this.controls.setAutoAccelerate(Boolean(settings.autoAccelerate));
    this.racers.forEach((r) => {
      r.steeringAssist = settings.steeringAssist !== false;
    });
    if (this.htmlLayer) {
      this.htmlLayer.setEnabled(settings.domOverlay);
      if (this.state === 'RACING') {
        this.htmlLayer.configureMode(this.mode === 'multiplayer');
      }
    }
  }

  startMode(mode, selectedTrackId) {
    this.mode = mode || 'grandprix';
    this.gpRoundIndex = 0;
    this.gpScores = {};

    const startTrack = this.mode === 'grandprix' ? TRACK_ORDER[0] : (selectedTrackId || 'html_circuit');
    if (startTrack !== this.trackId) {
      this._buildWorld(startTrack);
    }
    this.startRaceOnCurrentConfig();
  }

  nextGrandPrixRace() {
    if (this.gpRoundIndex < TRACK_ORDER.length - 1) {
      this.gpRoundIndex += 1;
      const nextTrack = TRACK_ORDER[this.gpRoundIndex];
      this._buildWorld(nextTrack);
      this.startRaceOnCurrentConfig();
    }
  }

  startRaceOnCurrentConfig() {
    this.audio.init();
    this.audio.startMusic();

    this.powerups.reset();
    this._rebuildRacers();

    const isSplit = this.mode === 'multiplayer';
    this.controls.setSoloMode(!isSplit);
    this.cameraSystem.updateAspect(window.innerWidth, window.innerHeight, isSplit);
    this.humanRacers.forEach((h, idx) => this.cameraSystem.snapToPlayer(idx, h));

    this.raceManager.startRace(this.mode, this.racers, this.track);
    this.ui.showRaceHud(
      this.mode,
      this.trackId,
      this.humanRacers,
      this.mode === 'grandprix' ? { index: this.gpRoundIndex } : null
    );
    this.htmlLayer.configureMode(isSplit);
    this.controls.setEnabled(true);
    this.state = 'RACING';
  }

  togglePause() {
    if (this.state === 'RACING') {
      this.state = 'PAUSED';
      this.controls.setEnabled(false);
      this.audio.updateEngine(0, false);
      this.ui.setPaused(true);
    } else if (this.state === 'PAUSED') {
      this.state = 'RACING';
      this.controls.setEnabled(true);
      this.ui.setPaused(false);
      this.lastTime = performance.now();
    }
  }

  toggleMute() {
    this.audio.init();
    const muted = this.audio.toggleMute();
    this.ui.setMutedState(muted);
  }

  returnToMenu() {
    this.state = 'MENU';
    this.controls.setEnabled(false);
    this.audio.updateEngine(0, false);
    this.htmlLayer.rootLayer.classList.add('hidden');
    this._rebuildRacers();
    this.ui.showMainMenu();
  }

  _activatePowerupForHuman(playerIndex) {
    if (this.state !== 'RACING' || !this.raceManager.canDrive()) return;
    const racer = this.humanRacers[playerIndex];
    if (!racer) return;
    this.powerups.activatePowerup(racer, this.racers, this.effects, this.audio);
  }

  _handleRaceFinish(standings) {
    this.state = 'RESULTS';
    this.controls.setEnabled(false);
    this.audio.updateEngine(0, false);
    this.htmlLayer.rootLayer.classList.add('hidden');

    // Persist Grand Prix points
    standings.forEach((r) => {
      this.gpScores[r.racerId + '_' + r.index] = r.gpPoints;
    });
    const gpStandings = [...this.racers].sort((a, b) => b.gpPoints - a.gpPoints);

    this.ui.showResults(standings, {
      mode: this.mode,
      trackId: this.trackId,
      gpRoundIndex: this.gpRoundIndex,
      gpTotalRounds: TRACK_ORDER.length,
      gpStandings,
    });
  }

  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.resize(w, h);
    this.cameraSystem.updateAspect(w, h, this.mode === 'multiplayer');
  }

  startLoop() {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now) => {
      this.rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this._update(dt);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  _update(dt) {
    if (this.state === 'PAUSED') {
      this.renderer.renderRace(this.scene, this.cameraSystem.cameras, this.mode === 'multiplayer');
      return;
    }

    this.elapsedTime += dt;
    if (this.updateEnvironment) this.updateEnvironment(dt, this.elapsedTime);

    if (this.state === 'MENU') {
      this.effects.update(dt, this.elapsedTime);
      this.cameraSystem.updateMenuCamera(this.elapsedTime);
      this.racers.forEach((r, idx) => {
        r.kart.updateVisuals(dt, {
          speed: 0,
          steerInput: Math.sin(this.elapsedTime * 1.4 + idx) * 0.35,
          driftDir: 0,
          isBoosting: false,
          hasShield: false,
          jumpOffset: 0,
          spinAngle: 0,
          time: this.elapsedTime,
        });
      });
      this.renderer.renderMenu(this.scene, this.cameraSystem.menuCamera);
      return;
    }

    if (this.state === 'RACING' || this.state === 'RESULTS') {
      const canDrive = this.state === 'RACING' && this.raceManager.canDrive();

      for (let i = 0; i < this.racers.length; i++) {
        const r = this.racers[i];
        const input = r.isAI
          ? (canDrive ? r.computeAiInput(dt, this.racers) : { throttle: 0, steer: 0, drift: false, jumpJustPressed: false, usePowerup: false })
          : this.controls.getPlayerInput(r.index);

        if (canDrive && input.usePowerup) {
          this.powerups.activatePowerup(r, this.racers, this.effects, this.audio);
        }
        r.update(dt, this.elapsedTime, input, canDrive, this.effects, this.audio);
      }

      this.collision.update(dt, this.racers, this.effects, this.audio);
      this.powerups.update(dt, this.elapsedTime, this.racers, this.roadObstacles, this.effects, this.audio);
      this.raceManager.update(dt, this.racers);
      this.effects.update(dt, this.elapsedTime);

      if (this.state === 'RACING') {
        let maxRatio = 0;
        for (let i = 0; i < this.humanRacers.length; i++) {
          maxRatio = Math.max(maxRatio, Math.abs(this.humanRacers[i].speed) / this.humanRacers[i].baseMaxSpeed);
        }
        this.audio.updateEngine(maxRatio, true);
      }

      const isSplit = this.mode === 'multiplayer';
      this.cameraSystem.updateRaceCameras(dt, this.humanRacers);
      this.htmlLayer.update(this.racers, this.cameraSystem.cameras, isSplit);
      this.ui.updateHud(this.humanRacers, this.racers.length, this.raceManager);
      this.controls.endFrame();

      this.renderer.renderRace(this.scene, this.cameraSystem.cameras, isSplit);
    }
  }

  dispose() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('fullscreenchange', this._onResize);
    this.controls.detach();
    this.audio.dispose();
    if (this.effects) this.effects.dispose();
    if (this.track) this.track.dispose();
    this.renderer.dispose();
  }
}
