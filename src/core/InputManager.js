(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Tracks keyboard input for smooth 8-directional surveyor movement.
   */
  class InputManager {
    constructor(target) {
      this._target = target || global;
      this._keys = new Set();
      this._onKeyDown = this._onKeyDown.bind(this);
      this._onKeyUp = this._onKeyUp.bind(this);
      this._onBlur = this._onBlur.bind(this);

      this._target.addEventListener("keydown", this._onKeyDown);
      this._target.addEventListener("keyup", this._onKeyUp);
      this._target.addEventListener("blur", this._onBlur);
    }

    _onKeyDown(e) {
      const code = e.code || e.key;
      if (
        code === "ArrowUp" ||
        code === "ArrowDown" ||
        code === "ArrowLeft" ||
        code === "ArrowRight" ||
        code === "Space"
      ) {
        e.preventDefault();
      }
      this._keys.add(code);
    }

    _onKeyUp(e) {
      const code = e.code || e.key;
      this._keys.delete(code);
    }

    _onBlur() {
      this._keys.clear();
    }

    isPressed(code) {
      return this._keys.has(code);
    }

    /**
     * Returns normalized movement intent vector { x, y } in [-1, 1].
     */
    getMovementVector() {
      let x = 0;
      let y = 0;

      if (this.isPressed("KeyA") || this.isPressed("ArrowLeft")) x -= 1;
      if (this.isPressed("KeyD") || this.isPressed("ArrowRight")) x += 1;
      if (this.isPressed("KeyW") || this.isPressed("ArrowUp")) y -= 1;
      if (this.isPressed("KeyS") || this.isPressed("ArrowDown")) y += 1;

      if (x !== 0 && y !== 0) {
        const inv = 1 / Math.SQRT2;
        x *= inv;
        y *= inv;
      }

      return { x, y };
    }

    /**
     * Returns angular rotation intent: -1 (CCW), 0, or +1 (CW), plus fine mode.
     */
    getRotationInput() {
      let dir = 0;
      if (this.isPressed("KeyQ") || this.isPressed("BracketLeft")) dir -= 1;
      if (this.isPressed("KeyE") || this.isPressed("BracketRight")) dir += 1;
      const fine = this.isPressed("ShiftLeft") || this.isPressed("ShiftRight");
      return { dir, fine };
    }

    destroy() {
      this._target.removeEventListener("keydown", this._onKeyDown);
      this._target.removeEventListener("keyup", this._onKeyUp);
      this._target.removeEventListener("blur", this._onBlur);
      this._keys.clear();
    }
  }

  ns.InputManager = InputManager;
})(window);
