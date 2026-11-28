// Turkey Run — keyboard + mouse input.
// Space / ArrowUp / W / click / tap: jump (twice for a double jump).
// ArrowDown / S: slide under the hanging carving knives.
// P: pause, M: mute, R: restart from an end screen, Enter: start.
export class Input {
  constructor(onAction) {
    this.jumpQueued = 0; // edge-triggered jump requests
    this.slideHeld = false;
    this.onAction = onAction; // called with 'start' | 'restart' | 'pause' | 'mute'
    this._keys = new Set();
    window.addEventListener('keydown', (e) => this._down(e));
    window.addEventListener('keyup', (e) => this._up(e));
    window.addEventListener('pointerdown', (e) => this._pointer(e));
    window.addEventListener('blur', () => { this._keys.clear(); this.slideHeld = false; });
  }

  _isJump(code) {
    return code === 'Space' || code === 'ArrowUp' || code === 'KeyW';
  }
  _isSlide(code) {
    return code === 'ArrowDown' || code === 'KeyS';
  }

  _down(e) {
    if (e.repeat) {
      if (this._isJump(e.code)) e.preventDefault();
      return;
    }
    if (this._isJump(e.code)) {
      e.preventDefault();
      this.jumpQueued += 1;
      this._keys.add(e.code);
    } else if (this._isSlide(e.code)) {
      e.preventDefault();
      this.slideHeld = true;
      this._keys.add(e.code);
    } else if (e.code === 'Enter') {
      this.onAction('start');
    } else if (e.code === 'KeyR') {
      this.onAction('restart');
    } else if (e.code === 'KeyP') {
      this.onAction('pause');
    } else if (e.code === 'KeyM') {
      this.onAction('mute');
    }
  }

  _up(e) {
    this._keys.delete(e.code);
    if (this._isSlide(e.code)) {
      this.slideHeld = this._keys.has('ArrowDown') || this._keys.has('KeyS');
    }
  }

  _pointer(e) {
    // Clicking anywhere is a jump; the canvas buttons handle their own
    // clicks first (they stopPropagation), so this only fires for the game.
    if (e.target && e.target.closest && e.target.closest('button')) return;
    this.jumpQueued += 1;
  }

  consumeJump() {
    if (this.jumpQueued > 0) {
      this.jumpQueued -= 1;
      return true;
    }
    return false;
  }

  clear() {
    this.jumpQueued = 0;
    this.slideHeld = false;
  }
}
