import { formatRaceTime } from './racing.js';
import { RACER_ROSTER, getRacerDef, createHtmlCharacterBody } from './racersData.js';
import { TRACK_DEFS, TRACK_ORDER } from './tracks.js';

const SETTINGS_KEY = 'pingu_kart_settings_v4';
const CHARS_KEY = 'pingu_kart_chars_v4';

export const DEFAULT_SETTINGS = {
  musicVolume: 65,
  sfxVolume: 80,
  quality: 'medium',
  cameraSensitivity: 10,
  autoAccelerate: false,
  steeringAssist: true,
  domOverlay: true,
};

export const DEFAULT_CHARS = {
  p1: { racerId: 'pingu', name: 'Pingu' },
  p2: { racerId: 'div', name: 'Robo-Pingu' },
};

export class UIManager {
  constructor(callbacks) {
    this.cb = callbacks;
    this.selectedMode = 'grandprix';
    this.selectedTrack = 'html_circuit';
    this.activePickSlot = 0; // 0 = P1, 1 = P2
    this.settings = this._loadStorage(SETTINGS_KEY, DEFAULT_SETTINGS);
    this.characters = this._loadStorage(CHARS_KEY, DEFAULT_CHARS);

    this.screens = {
      menu: document.getElementById('main-menu'),
      chars: document.getElementById('char-select-screen'),
      howto: document.getElementById('howto-screen'),
      settings: document.getElementById('settings-screen'),
      hud: document.getElementById('racing-hud'),
      pause: document.getElementById('pause-overlay'),
      results: document.getElementById('results-screen'),
    };

    this.splitDivider = document.getElementById('split-divider');
    this.countdownBanner = document.getElementById('countdown-banner');
    this.hudRaceTimer = document.getElementById('hud-race-timer');
    this.hudBestLap = document.getElementById('hud-best-lap');
    this.hudModePill = document.getElementById('hud-mode-pill');
    this.hudMuteBtn = document.getElementById('hud-mute-btn');
    this.hudAutoGasBtn = document.getElementById('hud-autogas-btn');

    this.playerHudEls = [0, 1].map((idx) => {
      const prefix = idx === 0 ? 'p1' : 'p2';
      const cpList = document.getElementById(`${prefix}-checkpoint-list`);
      return {
        avatarStage: document.getElementById(`${prefix}-hud-avatar`),
        name: document.getElementById(`${prefix}-hud-name`),
        lap: document.getElementById(`${prefix}-lap`),
        pos: document.getElementById(`${prefix}-position`),
        speed: document.getElementById(`${prefix}-speed`),
        boostMeter: document.getElementById(`${prefix}-boost-meter`),
        powerupBtn: document.getElementById(`${prefix}-powerup-btn`),
        powerupIcon: document.getElementById(`${prefix}-powerup-icon`),
        powerupLabel: document.getElementById(`${prefix}-powerup-label`),
        shieldBadge: document.getElementById(`${prefix}-shield-badge`),
        raceFeed: document.getElementById(`${prefix}-race-feed`),
        cpNodes: Array.from(cpList.querySelectorAll('li')),
      };
    });

    this._initMenuSnow();
    this._renderRosterGrid();
    this._bindEvents();
    this._syncFormsFromState();
    this._updateMenuShowcase();
    this._updateAutoGasButton();
  }

  _loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return structuredClone(fallback);
      return { ...structuredClone(fallback), ...JSON.parse(raw) };
    } catch {
      return structuredClone(fallback);
    }
  }

  _saveStorage(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      // ignore storage errors
    }
  }

  _initMenuSnow() {
    const layer = document.getElementById('menu-snow-layer');
    if (!layer) return;
    for (let i = 0; i < 36; i++) {
      const flake = document.createElement('span');
      flake.className = 'menu-snowflake';
      const size = 3 + Math.random() * 5;
      flake.style.width = `${size}px`;
      flake.style.height = `${size}px`;
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.opacity = String(0.35 + Math.random() * 0.55);
      flake.style.animationDuration = `${4 + Math.random() * 7}s`;
      flake.style.animationDelay = `${-Math.random() * 10}s`;
      layer.appendChild(flake);
    }
  }

  _renderRosterGrid() {
    const grid = document.getElementById('racer-roster-grid');
    if (!grid) return;
    grid.innerHTML = '';
    const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

    RACER_ROSTER.forEach((r) => {
      const card = document.createElement('div');
      card.className = 'roster-card';
      card.dataset.racerId = r.id;

      const stage = document.createElement('div');
      stage.className = 'roster-card__stage';
      stage.appendChild(createHtmlCharacterBody(r.id, { interactive: true }));

      const nameEl = document.createElement('div');
      nameEl.className = 'roster-card__name';
      nameEl.textContent = r.name;

      const descEl = document.createElement('div');
      descEl.className = 'roster-card__desc';
      descEl.textContent = r.personality;

      const statsEl = document.createElement('div');
      statsEl.className = 'roster-card__stats';
      statsEl.textContent = `SPD ${stars(r.statBars.speed)} • HND ${stars(r.statBars.handling)}`;

      card.append(stage, nameEl, descEl, statsEl);

      card.addEventListener('click', () => {
        if (this.activePickSlot === 0) {
          this.characters.p1.racerId = r.id;
          this.characters.p1.name = r.name;
          document.getElementById('p1-name-input').value = r.name;
        } else {
          this.characters.p2.racerId = r.id;
          this.characters.p2.name = r.name;
          document.getElementById('p2-name-input').value = r.name;
        }
        this._refreshRosterHighlights();
      });

      grid.appendChild(card);
    });

    this._refreshRosterHighlights();
  }

  _refreshRosterHighlights() {
    const cards = document.querySelectorAll('.roster-card');
    cards.forEach((card) => {
      card.classList.remove('roster-card--p1', 'roster-card--p2');
      card.querySelectorAll('.roster-badge').forEach((b) => b.remove());

      const id = card.dataset.racerId;
      if (id === this.characters.p1.racerId) {
        card.classList.add('roster-card--p1');
        const b = document.createElement('span');
        b.className = 'roster-badge roster-badge--p1';
        b.textContent = 'P1';
        card.appendChild(b);
      }
      if (id === this.characters.p2.racerId) {
        card.classList.add('roster-card--p2');
        const b = document.createElement('span');
        b.className = 'roster-badge roster-badge--p2';
        b.textContent = 'P2';
        if (id === this.characters.p1.racerId) b.style.right = '38px';
        card.appendChild(b);
      }
    });
  }

  _bindEvents() {
    // Game Mode cards
    const modeCards = document.querySelectorAll('.mode-card');
    modeCards.forEach((card) => {
      card.addEventListener('click', () => {
        modeCards.forEach((c) => c.classList.remove('mode-card--active'));
        card.classList.add('mode-card--active');
        this.selectedMode = card.dataset.mode;
        this._updateStartButtonLabel();
      });
    });

    // Track cards
    const trackCards = document.querySelectorAll('.level-card');
    trackCards.forEach((card) => {
      card.addEventListener('click', () => {
        trackCards.forEach((c) => c.classList.remove('level-card--active'));
        card.classList.add('level-card--active');
        this.selectedTrack = card.dataset.track;
        this._updateMenuShowcase();
        this.cb.onTrackSelected(this.selectedTrack);
      });
    });

    // Main Menu buttons
    document.getElementById('btn-play').addEventListener('click', () => {
      this.cb.onStartMode(this.selectedMode, this.selectedTrack);
    });
    document.getElementById('btn-characters').addEventListener('click', () => this.openModal('chars'));
    document.getElementById('btn-howto').addEventListener('click', () => this.openModal('howto'));
    document.getElementById('btn-settings').addEventListener('click', () => this.openModal('settings'));

    // Modal closes
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.dataset.close).classList.add('hidden');
      });
    });

    // Character Pick Tabs (P1 vs P2)
    const tabs = document.querySelectorAll('.char-tab');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.remove('char-tab--active'));
        tab.classList.add('char-tab--active');
        this.activePickSlot = Number(tab.dataset.pickSlot);
      });
    });

    // Character Form Submit
    document.getElementById('character-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const p1Name = document.getElementById('p1-name-input').value.trim();
      const p2Name = document.getElementById('p2-name-input').value.trim();
      if (p1Name) this.characters.p1.name = p1Name;
      if (p2Name) this.characters.p2.name = p2Name;
      this._saveStorage(CHARS_KEY, this.characters);
      this._updateMenuShowcase();
      this.screens.chars.classList.add('hidden');
      this.cb.onCharactersUpdated(this.characters);
    });

    // Settings Form
    const settingsForm = document.getElementById('settings-form');
    const musicInput = document.getElementById('setting-music-vol');
    const sfxInput = document.getElementById('setting-sfx-vol');
    const camSensInput = document.getElementById('setting-cam-sens');

    musicInput.addEventListener('input', () => {
      document.getElementById('music-vol-label').textContent = `${musicInput.value}%`;
    });
    sfxInput.addEventListener('input', () => {
      document.getElementById('sfx-vol-label').textContent = `${sfxInput.value}%`;
    });
    camSensInput.addEventListener('input', () => {
      document.getElementById('cam-sens-label').textContent = `${(Number(camSensInput.value) / 10).toFixed(1)}x`;
    });

    document.getElementById('btn-fullscreen').addEventListener('click', () => this.toggleFullscreen());

    document.getElementById('btn-reset-settings').addEventListener('click', () => {
      this.settings = structuredClone(DEFAULT_SETTINGS);
      this._syncFormsFromState();
      this._saveStorage(SETTINGS_KEY, this.settings);
      this._updateAutoGasButton();
      this.cb.onSettingsApplied(this.settings);
    });

    settingsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.settings = {
        musicVolume: Number(musicInput.value),
        sfxVolume: Number(sfxInput.value),
        quality: document.getElementById('setting-quality').value,
        cameraSensitivity: Number(camSensInput.value),
        autoAccelerate: document.getElementById('setting-auto-accel').checked,
        steeringAssist: document.getElementById('setting-steer-assist').checked,
        domOverlay: document.getElementById('setting-dom-overlay').checked,
      };
      this._saveStorage(SETTINGS_KEY, this.settings);
      this._updateAutoGasButton();
      this.cb.onSettingsApplied(this.settings);
      this.screens.settings.classList.add('hidden');
    });

    // HUD Controls
    document.getElementById('hud-pause-btn').addEventListener('click', () => this.cb.onPauseToggle());
    this.hudMuteBtn.addEventListener('click', () => this.cb.onMuteToggle());
    this.hudAutoGasBtn.addEventListener('click', () => {
      this.settings.autoAccelerate = !this.settings.autoAccelerate;
      document.getElementById('setting-auto-accel').checked = this.settings.autoAccelerate;
      this._saveStorage(SETTINGS_KEY, this.settings);
      this._updateAutoGasButton();
      this.cb.onSettingsApplied(this.settings);
    });

    this.playerHudEls[0].powerupBtn.addEventListener('click', () => this.cb.onPowerupClick(0));
    this.playerHudEls[1].powerupBtn.addEventListener('click', () => this.cb.onPowerupClick(1));

    // Pause Overlay
    document.getElementById('btn-resume').addEventListener('click', () => this.cb.onPauseToggle());
    document.getElementById('btn-restart-pause').addEventListener('click', () => this.cb.onRestartRace());
    document.getElementById('btn-settings-pause').addEventListener('click', () => this.openModal('settings'));
    document.getElementById('btn-quit-menu').addEventListener('click', () => this.cb.onReturnToMenu());

    // Results Overlay
    document.getElementById('btn-next-gp').addEventListener('click', () => this.cb.onNextGrandPrixRace());
    document.getElementById('btn-race-again').addEventListener('click', () => this.cb.onRestartRace());
    document.getElementById('btn-results-menu').addEventListener('click', () => this.cb.onReturnToMenu());
  }

  _updateStartButtonLabel() {
    const btn = document.querySelector('#btn-play span');
    if (!btn) return;
    const labels = {
      grandprix: '🏆 START GRAND PRIX',
      quickrace: '⚡ START QUICK RACE',
      multiplayer: '👥 START 2P SPLIT-SCREEN',
      timetrial: '⏱️ START TIME TRIAL',
    };
    btn.textContent = labels[this.selectedMode] || '🏁 START RACE';
  }

  _updateAutoGasButton() {
    if (!this.hudAutoGasBtn) return;
    const on = Boolean(this.settings.autoAccelerate);
    this.hudAutoGasBtn.textContent = on ? '🚗 AUTO-GAS: ON' : '🚗 AUTO-GAS: OFF';
    this.hudAutoGasBtn.classList.toggle('hud-icon-btn--active', on);
  }

  _syncFormsFromState() {
    document.getElementById('p1-name-input').value = this.characters.p1.name;
    document.getElementById('p2-name-input').value = this.characters.p2.name;
    this._refreshRosterHighlights();

    document.getElementById('setting-music-vol').value = this.settings.musicVolume;
    document.getElementById('music-vol-label').textContent = `${this.settings.musicVolume}%`;
    document.getElementById('setting-sfx-vol').value = this.settings.sfxVolume;
    document.getElementById('sfx-vol-label').textContent = `${this.settings.sfxVolume}%`;
    document.getElementById('setting-quality').value = this.settings.quality;
    document.getElementById('setting-cam-sens').value = this.settings.cameraSensitivity;
    document.getElementById('cam-sens-label').textContent = `${(this.settings.cameraSensitivity / 10).toFixed(1)}x`;
    document.getElementById('setting-auto-accel').checked = Boolean(this.settings.autoAccelerate);
    document.getElementById('setting-steer-assist').checked = this.settings.steeringAssist !== false;
    document.getElementById('setting-dom-overlay').checked = this.settings.domOverlay;
  }

  _updateMenuShowcase() {
    const p1Def = getRacerDef(this.characters.p1.racerId);
    const p2Def = getRacerDef(this.characters.p2.racerId);
    const trackDef = TRACK_DEFS[this.selectedTrack] || TRACK_DEFS.html_circuit;

    document.getElementById('menu-track-pill').textContent = `TRACK: ${trackDef.name.toUpperCase()}`;

    const p1Stage = document.getElementById('menu-p1-stage');
    const p2Stage = document.getElementById('menu-p2-stage');
    if (p1Stage) {
      p1Stage.innerHTML = '';
      p1Stage.appendChild(createHtmlCharacterBody(p1Def.id, { interactive: true }));
    }
    if (p2Stage) {
      p2Stage.innerHTML = '';
      p2Stage.appendChild(createHtmlCharacterBody(p2Def.id, { interactive: true }));
    }

    document.getElementById('menu-p1-name').textContent = this.characters.p1.name;
    document.getElementById('menu-p1-desc').textContent = p1Def.personality;
    document.getElementById('menu-p2-name').textContent = this.characters.p2.name;
    document.getElementById('menu-p2-desc').textContent = p2Def.personality;
  }

  openModal(name) {
    if (this.screens[name]) this.screens[name].classList.remove('hidden');
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  showMainMenu() {
    this.screens.menu.classList.remove('hidden');
    this.screens.hud.classList.add('hidden');
    this.screens.pause.classList.add('hidden');
    this.screens.results.classList.add('hidden');
    this.splitDivider.classList.add('hidden');
  }

  showRaceHud(mode, trackId, humanRacers, gpRoundInfo = null) {
    this.screens.menu.classList.add('hidden');
    this.screens.chars.classList.add('hidden');
    this.screens.howto.classList.add('hidden');
    this.screens.settings.classList.add('hidden');
    this.screens.pause.classList.add('hidden');
    this.screens.results.classList.add('hidden');
    this.screens.hud.classList.remove('hidden');

    const isSplit = mode === 'multiplayer';
    this.screens.hud.classList.toggle('solo-mode', !isSplit);
    this.splitDivider.classList.toggle('hidden', !isSplit);

    const trackDef = TRACK_DEFS[trackId] || TRACK_DEFS.html_circuit;
    const modeTag =
      mode === 'grandprix' && gpRoundInfo
        ? `GRAND PRIX (${gpRoundInfo.index + 1}/${TRACK_ORDER.length})`
        : mode === 'timetrial'
          ? 'TIME TRIAL'
          : mode === 'multiplayer'
            ? '2P SPLIT-SCREEN'
            : 'QUICK RACE';

    this.hudModePill.textContent = `${modeTag} • ${trackDef.name.toUpperCase()}`;

    humanRacers.forEach((r, idx) => {
      const els = this.playerHudEls[idx];
      if (!els) return;
      els.name.textContent = r.name;
      els.avatarStage.innerHTML = '';
      els.avatarStage.appendChild(createHtmlCharacterBody(r.racerId));
    });
  }

  setPaused(paused) {
    this.screens.pause.classList.toggle('hidden', !paused);
  }

  setMutedState(muted) {
    this.hudMuteBtn.textContent = muted ? '🔇 MUTED' : '🔊 AUDIO';
  }

  _formatOrdinal(n) {
    if (n === 1) return '1<sup>st</sup>';
    if (n === 2) return '2<sup>nd</sup>';
    if (n === 3) return '3<sup>rd</sup>';
    return `${n}<sup>th</sup>`;
  }

  updateHud(humanRacers, totalRacers, raceManager) {
    this.hudRaceTimer.textContent = formatRaceTime(raceManager.raceTime);
    this.hudBestLap.textContent = `BEST: ${formatRaceTime(raceManager.bestOverallLap)}`;

    if (raceManager.countdownText) {
      this.countdownBanner.textContent = raceManager.countdownText;
      this.countdownBanner.classList.remove('hidden');
    } else {
      this.countdownBanner.classList.add('hidden');
    }

    for (let i = 0; i < humanRacers.length; i++) {
      const p = humanRacers[i];
      const els = this.playerHudEls[i];
      if (!els) continue;

      els.lap.textContent = `${Math.min(p.lap, raceManager.totalLaps)}/${raceManager.totalLaps}`;
      els.pos.innerHTML = `${this._formatOrdinal(p.positionRank)}<small>/${totalRacers}</small>`;
      els.speed.textContent = String(Math.round(Math.abs(p.speed) * 3.1));
      els.boostMeter.value = Math.round(p.boostMeter);

      if (p.heldPowerup) {
        els.powerupBtn.disabled = false;
        els.powerupIcon.textContent = p.heldPowerup.icon;
        els.powerupLabel.textContent = p.heldPowerup.label;
      } else {
        els.powerupBtn.disabled = true;
        els.powerupIcon.textContent = '❓';
        els.powerupLabel.textContent = 'EMPTY';
      }

      els.shieldBadge.classList.toggle('hidden', p.shieldTimer <= 0);
      els.raceFeed.textContent = p.notificationText || 'Tap SPACE to jump hurdles • Hold to drift!';

      for (let c = 0; c < els.cpNodes.length; c++) {
        const li = els.cpNodes[c];
        li.classList.remove('cp-node--passed', 'cp-node--active');
        if (p.passedCheckpoints[c]) li.classList.add('cp-node--passed');
        else if (p.nextCheckpointIndex === c) li.classList.add('cp-node--active');
      }
    }
  }

  showResults(standings, { mode, trackId, gpRoundIndex, gpTotalRounds, gpStandings }) {
    const titleEl = document.getElementById('results-title');
    const subEl = document.getElementById('results-subtitle');
    const listEl = document.getElementById('results-standings');
    const nextGpBtn = document.getElementById('btn-next-gp');
    const raceAgainBtn = document.getElementById('btn-race-again');

    const trackDef = TRACK_DEFS[trackId] || TRACK_DEFS.html_circuit;
    const isGp = mode === 'grandprix';
    const hasNextGp = isGp && gpRoundIndex < gpTotalRounds - 1;
    const isFinalGp = isGp && gpRoundIndex === gpTotalRounds - 1;

    nextGpBtn.classList.toggle('hidden', !hasNextGp);
    raceAgainBtn.classList.toggle('hidden', hasNextGp);

    const displayList = isFinalGp && gpStandings ? gpStandings : standings;
    const winner = displayList[0];

    if (isFinalGp) {
      titleEl.textContent = `🏆 GRAND PRIX CHAMPION: ${winner.name.toUpperCase()}!`;
      subEl.textContent = `Final Championship Cup Standings (${gpTotalRounds} Tracks)`;
    } else if (mode === 'timetrial') {
      titleEl.textContent = `⏱️ FINISHED IN ${formatRaceTime(winner.finishTime)}!`;
      subEl.textContent = `${trackDef.name} • Best Lap: ${formatRaceTime(winner.bestLapTime)}`;
    } else {
      titleEl.textContent = `🏆 ${winner.name.toUpperCase()} WINS!`;
      subEl.textContent = isGp
        ? `Grand Prix Race ${gpRoundIndex + 1}/${gpTotalRounds} • ${trackDef.name}`
        : `${trackDef.name} • 3 Laps Complete`;
    }

    listEl.innerHTML = '';
    displayList.forEach((r, idx) => {
      const row = document.createElement('div');
      row.className = `result-row ${idx === 0 ? 'result-row--winner' : ''}`;

      const left = document.createElement('div');
      left.className = 'result-row__left';

      const rank = document.createElement('span');
      rank.className = 'result-rank';
      rank.textContent = `#${idx + 1}`;

      const miniBody = createHtmlCharacterBody(r.racerId);
      miniBody.style.transform = 'scale(0.68)';

      const info = document.createElement('div');
      info.innerHTML = `
        <strong>${r.name} ${r.isAI ? '<small style="opacity:0.65">(AI)</small>' : '<small style="color:#ffd13b">(YOU)</small>'}</strong>
        <div style="font-size:12px;color:#bfe4ff;">Best Lap: ${formatRaceTime(r.bestLapTime)}</div>
      `;
      left.append(rank, miniBody, info);

      const stats = document.createElement('div');
      stats.className = 'result-stats';
      stats.innerHTML = isGp
        ? `<span>🏆 <strong>${r.gpPoints} pts</strong></span><span>⏱️ ${r.finished ? formatRaceTime(r.finishTime) : 'Racing'}</span>`
        : `<span>⏱️ ${r.finished ? formatRaceTime(r.finishTime) : 'Racing'}</span>`;

      row.append(left, stats);
      listEl.appendChild(row);
    });

    this.screens.results.classList.remove('hidden');
  }
}
