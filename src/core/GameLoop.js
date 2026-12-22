(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Fixed-safe requestAnimationFrame loop with delta-time clamping.
   */
  class GameLoop {
    constructor(onUpdate, onRender) {
      this.onUpdate = onUpdate;
      this.onRender = onRender;
      this._rafId = null;
      this._lastTime = 0;
      this._running = false;
      this._tick = this._tick.bind(this);
    }

    start() {
      if (this._running) return;
      this._running = true;
      this._lastTime = performance.now();
      this._rafId = requestAnimationFrame(this._tick);
    }

    stop() {
      this._running = false;
      if (this._rafId !== null) {
        cancelAnimationFrame(this._rafId);
        this._rafId = null;
      }
    }

    _tick(now) {
      if (!this._running) return;
      const dt = Math.min((now - this._lastTime) / 1000, 0.1);
      this._lastTime = now;

      this.onUpdate(dt);
      this.onRender();

      this._rafId = requestAnimationFrame(this._tick);
    }
  }

  ns.GameLoop = GameLoop;
})(window);
