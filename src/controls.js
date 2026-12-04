/**
 * Simultaneous two-player keyboard input manager matching Section 8 controls:
 * Player 1: W/A/S/D (plus Arrow keys in solo modes), Space = Jump/Drift, E = Use Power-Up
 * Player 2: Arrow keys, Shift = Jump/Drift, Enter = Use Power-Up
 */
export class ControlsManager {
  constructor() {
    this.downCodes = new Set();
    this.justPressedCodes = new Set();
    this.onPauseToggle = null;
    this.onMuteToggle = null;
    this.enabled = false;
    this.soloMode = true;
    this.autoAccelerate = false;

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onBlur = this._onBlur.bind(this);
  }

  attach() {
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
  }

  detach() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) {
      this.downCodes.clear();
      this.justPressedCodes.clear();
    }
  }

  setSoloMode(isSolo) {
    this.soloMode = Boolean(isSolo);
  }

  setAutoAccelerate(enabled) {
    this.autoAccelerate = Boolean(enabled);
  }

  _isTextEditingTarget(target) {
    if (!target) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  }

  _onKeyDown(e) {
    if (this._isTextEditingTarget(e.target)) return;

    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (!e.repeat && this.onPauseToggle) {
        this.onPauseToggle();
      }
      return;
    }

    if (e.code === 'KeyM' && !e.repeat && this.onMuteToggle) {
      this.onMuteToggle();
      return;
    }

    if (
      this.enabled &&
      (e.code === 'Space' ||
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight')
    ) {
      e.preventDefault();
    }

    if (!this.downCodes.has(e.code)) {
      this.justPressedCodes.add(e.code);
    }
    this.downCodes.add(e.code);
  }

  _onKeyUp(e) {
    this.downCodes.delete(e.code);
  }

  _onBlur() {
    this.downCodes.clear();
    this.justPressedCodes.clear();
  }

  isDown(code) {
    return this.enabled && this.downCodes.has(code);
  }

  consumeJustPressed(code) {
    if (!this.enabled) return false;
    if (this.justPressedCodes.has(code)) {
      this.justPressedCodes.delete(code);
      return true;
    }
    return false;
  }

  endFrame() {
    this.justPressedCodes.clear();
  }

  getPlayerInput(playerIndex) {
    if (!this.enabled) {
      return {
        throttle: 0,
        steer: 0,
        drift: false,
        jumpJustPressed: false,
        usePowerup: false,
        resetKart: false,
      };
    }

    if (playerIndex === 0) {
      const accel = this.isDown('KeyW') || (this.soloMode && this.isDown('ArrowUp')) ? 1 : 0;
      const brake = this.isDown('KeyS') || (this.soloMode && this.isDown('ArrowDown')) ? 1 : 0;
      const left = this.isDown('KeyA') || (this.soloMode && this.isDown('ArrowLeft')) ? 1 : 0;
      const right = this.isDown('KeyD') || (this.soloMode && this.isDown('ArrowRight')) ? 1 : 0;

      const throttle = brake > 0 ? -1 : accel > 0 || this.autoAccelerate ? 1 : 0;
      const drift = this.isDown('Space');
      const jumpJustPressed = this.consumeJustPressed('Space');
      const usePowerup =
        this.consumeJustPressed('KeyE') ||
        (this.soloMode && this.consumeJustPressed('Enter'));
      const resetKart = this.consumeJustPressed('KeyR');

      return {
        throttle,
        steer: left - right,
        drift,
        jumpJustPressed,
        usePowerup,
        resetKart,
      };
    }

    // Player 2 in Local Multiplayer
    const accel = this.isDown('ArrowUp') ? 1 : 0;
    const brake = this.isDown('ArrowDown') ? 1 : 0;
    const left = this.isDown('ArrowLeft') ? 1 : 0;
    const right = this.isDown('ArrowRight') ? 1 : 0;
    const throttle = brake > 0 ? -1 : accel > 0 || this.autoAccelerate ? 1 : 0;

    const drift = this.isDown('ShiftRight') || this.isDown('ShiftLeft');
    const jumpJustPressed =
      this.consumeJustPressed('ShiftRight') || this.consumeJustPressed('ShiftLeft');
    const usePowerup =
      this.consumeJustPressed('Enter') || this.consumeJustPressed('NumpadEnter');
    const resetKart = this.consumeJustPressed('Backspace');

    return {
      throttle,
      steer: left - right,
      drift,
      jumpJustPressed,
      usePowerup,
      resetKart,
    };
  }
}
