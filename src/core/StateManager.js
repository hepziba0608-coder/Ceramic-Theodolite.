(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Manages top-level game screens and chamber state.
   */
  class StateManager {
    constructor(config) {
      this.config = config;
      this.screen = "TITLE"; // "TITLE" | "CHAMBER"
      this.currentLevelIndex = 0;
      this.azimuthDeg = 45.0;
      this.elapsedSeconds = 0;
      this._listeners = new Set();
    }

    onChange(listener) {
      this._listeners.add(listener);
      return () => this._listeners.delete(listener);
    }

    _notify() {
      for (const listener of this._listeners) {
        listener(this.getSnapshot());
      }
    }

    setScreen(nextScreen) {
      if (this.screen === nextScreen) return;
      this.screen = nextScreen;
      this._notify();
    }

    getCurrentLevel() {
      return this.config.levels[this.currentLevelIndex];
    }

    getSnapshot() {
      return {
        screen: this.screen,
        level: this.getCurrentLevel(),
        totalLevels: this.config.totalLevels,
        azimuthDeg: this.azimuthDeg,
        elapsedSeconds: this.elapsedSeconds
      };
    }
  }

  ns.StateManager = StateManager;
})(window);
