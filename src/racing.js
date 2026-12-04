/**
 * Complete 3-lap racing manager supporting:
 * - Grand Prix (4-track championship cup with points)
 * - Time Trial (solo best lap & race record)
 * - Local Multiplayer (2P split-screen + AI grid)
 * - Quick Race (single race vs 5 AI opponents)
 */
const GP_POINTS_TABLE = [15, 12, 10, 8, 6, 4];

export class RaceManager {
  constructor(track, audio, onRaceFinish, onCheckpointCrossed = null) {
    this.track = track;
    this.audio = audio;
    this.onRaceFinish = onRaceFinish;
    this.onCheckpointCrossed = onCheckpointCrossed;

    this.mode = 'grandprix'; // 'grandprix' | 'timetrial' | 'multiplayer' | 'quickrace'
    this.totalLaps = 3;
    this.phase = 'IDLE';

    this.countdownTimer = 0;
    this.lastCountdownStep = 4;
    this.countdownText = '';
    this.raceTime = 0;
    this.bestOverallLap = Infinity;
    this.winner = null;
  }

  startRace(mode, racers, track) {
    this.track = track || this.track;
    this.mode = mode;
    this.raceTime = 0;
    this.bestOverallLap = Infinity;
    this.winner = null;

    this.phase = 'COUNTDOWN';
    this.countdownTimer = 3.6;
    this.lastCountdownStep = 4;
    this.countdownText = '3';
    racers.forEach((r) => {
      r.lapStartTime = 0;
      r.setNotification(`${r.racerDef.name} ready!`);
    });
  }

  canDrive() {
    return this.phase === 'RACING';
  }

  update(dt, racers) {
    if (this.phase === 'IDLE' || this.phase === 'FINISHED') return;

    if (this.phase === 'COUNTDOWN') {
      this.countdownTimer -= dt;
      const step = Math.ceil(this.countdownTimer);
      if (step < this.lastCountdownStep && step >= 1) {
        this.lastCountdownStep = step;
        this.countdownText = String(step);
        if (this.audio) this.audio.playCountdown(false);
      }
      if (this.countdownTimer <= 0.6 && this.lastCountdownStep > 0) {
        this.lastCountdownStep = 0;
        this.countdownText = 'GO!';
        this.phase = 'RACING';
        if (this.audio) this.audio.playCountdown(true);
        racers.forEach((r) => {
          r.lapStartTime = 0;
          r.setNotification('🏁 GO! GO! GO!', 1.8);
        });
      }
      return;
    }

    // RACING phase
    this.raceTime += dt;
    if (this.countdownText === 'GO!' && this.raceTime > 0.9) {
      this.countdownText = '';
    }

    for (let i = 0; i < racers.length; i++) {
      const r = racers[i];
      if (r.finished) continue;

      const effectiveT = r.nextCheckpointIndex === 0 && r.trackT > 0.85 ? r.trackT - 1 : r.trackT;
      r.raceProgress = (r.lap - 1) + Math.max(-0.05, Math.min(0.999, effectiveT));

      const targetCp = this.track.checkpoints[r.nextCheckpointIndex];
      if (!targetCp) continue;

      const dx = r.position.x - targetCp.position.x;
      const dz = r.position.z - targetCp.position.z;
      if (dx * dx + dz * dz < targetCp.radius * targetCp.radius) {
        const fwdDot = Math.sin(r.yaw) * targetCp.tangent.x + Math.cos(r.yaw) * targetCp.tangent.z;
        if (fwdDot < -0.15) continue;

        r.passedCheckpoints[r.nextCheckpointIndex] = true;
        if (!r.isAI && this.onCheckpointCrossed) {
          this.onCheckpointCrossed(r, r.nextCheckpointIndex, targetCp);
        }

        if (!targetCp.isFinish) {
          r.nextCheckpointIndex += 1;
          if (!r.isAI) r.setNotification(`✓ ${targetCp.label} CLEARED!`, 1.3);
        } else {
          const lapDuration = this.raceTime - r.lapStartTime;
          if (lapDuration < r.bestLapTime) r.bestLapTime = lapDuration;
          if (!r.isAI && lapDuration < this.bestOverallLap) this.bestOverallLap = lapDuration;
          r.lapStartTime = this.raceTime;

          if (r.lap >= this.totalLaps) {
            r.finished = true;
            r.finishTime = this.raceTime;
            r.raceProgress = this.totalLaps + 1 + (1 / Math.max(0.1, this.raceTime));
            r.setNotification('🏆 FINISHED!', 4.0);
            if (!this.winner) this.winner = r;
          } else {
            r.lap += 1;
            r.nextCheckpointIndex = 0;
            r.passedCheckpoints.fill(false);

            const isFinalLap = r.lap === this.totalLaps;
            if (!r.isAI) {
              r.setNotification(isFinalLap ? '🔥 FINAL LAP!' : `🏁 LAP ${r.lap}/${this.totalLaps}!`, 2.2);
              if (this.audio) this.audio.playLapComplete(isFinalLap);
            }
          }
        }
      }
    }

    // Update live rankings
    const sorted = this.getStandings(racers);
    for (let rank = 0; rank < sorted.length; rank++) {
      sorted[rank].positionRank = rank + 1;
    }

    // End race once all human players finish
    const humans = racers.filter((r) => !r.isAI);
    if (humans.length > 0 && humans.every((h) => h.finished)) {
      this.phase = 'FINISHED';
      if (this.audio) this.audio.playVictory();
      if (this.onRaceFinish) {
        const finalStandings = this.getStandings(racers);
        finalStandings.forEach((racer, idx) => {
          racer.gpPoints += GP_POINTS_TABLE[idx] || 2;
        });
        this.onRaceFinish(finalStandings);
      }
    }
  }

  getStandings(racers) {
    return [...racers].sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.raceProgress - a.raceProgress;
    });
  }
}

export function formatRaceTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '--:--.--';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const hundredths = Math.floor((seconds * 100) % 100);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(hundredths).padStart(2, '0')}`;
}
