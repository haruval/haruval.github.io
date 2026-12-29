// Mouse capture.
//
// `unadjustedMovement` asks the browser for raw OS mouse input: no pointer
// acceleration, no Windows pointer-speed multiplier, no display scaling. One count from the
// sensor is movementX === 1, which is what makes the Valorant maths exact.
export class Input {
  constructor(el, { onMove, onDown, onUp, onLock, onUnlock }) {
    this.el = el; this.locked = false; this.raw = null; this.firing = false;
    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === el;
      if (!this.locked) { this.firing = false; onUnlock(); } else onLock();
    });
    document.addEventListener('mousemove', (e) => { if (this.locked) onMove(e.movementX, e.movementY); });
    document.addEventListener('mousedown', (e) => {
      if (!this.locked || e.button !== 0) return;
      // Pointer Lock spec: motion is only ever delivered by mousemove, which the browser
      // flushes before the click, so the view is already where the player clicked.
      this.firing = true; onDown(e);
    });
    document.addEventListener('mouseup', (e) => { if (e.button === 0) { this.firing = false; if (this.locked) onUp(e); } });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  async lock() {
    if (this.locked) return true;
    try {
      const p = this.el.requestPointerLock({ unadjustedMovement: true });
      if (!p) { this.raw = false; return true; } // older engines: options ignored, no promise
      await p; this.raw = true; return true;
    } catch (err) {
      if (err && err.name === 'NotSupportedError') {
        this.raw = false;
        try { await this.el.requestPointerLock(); return true; } catch { return false; }
      }
      return false; // most often: Chrome's ~1s cooldown after Esc
    }
  }
  unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
}
