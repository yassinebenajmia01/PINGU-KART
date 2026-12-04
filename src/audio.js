/**
 * Procedural Web Audio API sound effects & winter arcade music generator.
 * Requires no external audio files and respects mute + separate music/SFX volumes.
 */
export class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;

    this.musicVolume = 0.65;
    this.sfxVolume = 0.8;
    this.muted = false;

    this.engineOsc = null;
    this.engineGain = null;
    this.musicTimer = null;
    this.musicStep = 0;
    this.musicPlaying = false;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.musicGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();

    this.musicGain.connect(this.masterGain);
    this.sfxGain.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this._applyVolumes();
    this._initEngineLoop();
  }

  _initEngineLoop() {
    if (!this.ctx || this.engineOsc) return;
    this.engineOsc = this.ctx.createOscillator();
    this.engineGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;

    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.value = 65;
    this.engineGain.gain.value = 0.0;

    this.engineOsc.connect(filter);
    filter.connect(this.engineGain);
    this.engineGain.connect(this.sfxGain);
    this.engineOsc.start();
  }

  setVolumes(musicVol, sfxVol) {
    this.musicVolume = Math.max(0, Math.min(1, musicVol));
    this.sfxVolume = Math.max(0, Math.min(1, sfxVol));
    this._applyVolumes();
  }

  toggleMute() {
    this.muted = !this.muted;
    this._applyVolumes();
    return this.muted;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this._applyVolumes();
  }

  _applyVolumes() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, now, 0.02);
    this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.25, now, 0.03);
    this.sfxGain.gain.setTargetAtTime(this.sfxVolume * 0.6, now, 0.03);
  }

  updateEngine(maxSpeedRatio, active) {
    if (!this.ctx || !this.engineOsc || !this.engineGain) return;
    const now = this.ctx.currentTime;
    if (!active || this.muted) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.06);
      return;
    }
    const targetFreq = 62 + Math.min(1.4, maxSpeedRatio) * 115;
    const targetGain = 0.035 + Math.min(1, maxSpeedRatio) * 0.055;
    this.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.06);
    this.engineGain.gain.setTargetAtTime(targetGain, now, 0.06);
  }

  startMusic() {
    this.init();
    if (!this.ctx || this.musicPlaying) return;
    this.musicPlaying = true;
    // Cheerful winter arcade melody in C major / F lydian feel
    const melody = [
      523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
      523.25, 587.33, 659.25, 783.99, 698.46, 659.25, 587.33, 493.88,
      523.25, 659.25, 783.99, 1046.5, 987.77, 880.0, 783.99, 659.25,
      698.46, 880.0, 783.99, 659.25, 587.33, 659.25, 523.25, 0,
    ];
    const bass = [
      130.81, 130.81, 196.0, 196.0, 174.61, 174.61, 196.0, 196.0,
      130.81, 130.81, 164.81, 164.81, 174.61, 174.61, 196.0, 196.0,
    ];

    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.muted || !this.musicPlaying) return;
      const now = this.ctx.currentTime;
      const note = melody[this.musicStep % melody.length];
      const bassNote = bass[Math.floor(this.musicStep / 2) % bass.length];

      if (note > 0) {
        this._playTone(note, 0.14, 'triangle', 0.14, this.musicGain, now);
      }
      if (this.musicStep % 2 === 0 && bassNote > 0) {
        this._playTone(bassNote, 0.22, 'sine', 0.18, this.musicGain, now);
      }
      this.musicStep = (this.musicStep + 1) % melody.length;
    }, 175);
  }

  stopMusic() {
    this.musicPlaying = false;
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  _playTone(freq, duration, type = 'sine', volume = 0.25, destination = null, startTime = null) {
    if (!this.ctx || this.muted) return;
    const t = startTime ?? this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc.connect(gain);
    gain.connect(destination || this.sfxGain);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  playFishCollect() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this._playTone(784, 0.09, 'sine', 0.3, this.sfxGain, now);
    this._playTone(1046.5, 0.14, 'triangle', 0.32, this.sfxGain, now + 0.06);
  }

  playBoost() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.28);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  playSnowballThrow() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.16);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playSnowballHit() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this._playTone(150, 0.18, 'square', 0.28, this.sfxGain, now);
    this._playTone(95, 0.22, 'sawtooth', 0.25, this.sfxGain, now + 0.04);
  }

  playShield() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this._playTone(523.25, 0.12, 'sine', 0.25, this.sfxGain, now);
    this._playTone(659.25, 0.12, 'sine', 0.25, this.sfxGain, now + 0.08);
    this._playTone(987.77, 0.22, 'sine', 0.25, this.sfxGain, now + 0.16);
  }

  playCollision(intensity = 0.7) {
    this.init();
    if (!this.ctx) return;
    const vol = Math.min(0.4, 0.14 + intensity * 0.25);
    this._playTone(95, 0.16, 'triangle', vol);
  }

  playDrift() {
    this.init();
    if (!this.ctx) return;
    this._playTone(260, 0.05, 'sawtooth', 0.05);
  }

  playBrake() {
    this.init();
    if (!this.ctx) return;
    this._playTone(135, 0.06, 'triangle', 0.06);
  }

  playJump() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.14);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playBananaSlip() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    this._playTone(540, 0.09, 'triangle', 0.25, this.sfxGain, now);
    this._playTone(320, 0.14, 'sawtooth', 0.22, this.sfxGain, now + 0.07);
  }

  playExplosion() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.45);
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  playCountdown(isGo = false) {
    this.init();
    if (!this.ctx) return;
    if (isGo) {
      const now = this.ctx.currentTime;
      this._playTone(880, 0.28, 'triangle', 0.36, this.sfxGain, now);
      this._playTone(1174.66, 0.35, 'sine', 0.3, this.sfxGain, now + 0.06);
    } else {
      this._playTone(440, 0.16, 'triangle', 0.3);
    }
  }

  playLapComplete(isFinal = false) {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = isFinal ? [587.33, 739.99, 880, 1174.66] : [523.25, 659.25, 783.99];
    notes.forEach((n, i) => {
      this._playTone(n, 0.16, 'triangle', 0.3, this.sfxGain, now + i * 0.09);
    });
  }

  playVictory() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.12, 0.24, 0.38, 0.56, 0.72];
    fanfare.forEach((n, i) => {
      this._playTone(n, i === fanfare.length - 1 ? 0.48 : 0.14, 'triangle', 0.34, this.sfxGain, now + times[i]);
    });
  }

  dispose() {
    this.stopMusic();
    if (this.engineOsc) {
      try {
        this.engineOsc.stop();
      } catch {
        // ignore if already stopped
      }
      this.engineOsc = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
