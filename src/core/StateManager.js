(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  const STORAGE_KEY = "ceramicTheodolite_settings_v1";

  const DEFAULT_SETTINGS = Object.freeze({
    audioEnabled: true,
    emberAnimation: true,
    highContrastGrid: false,
    tempUnit: "C"
  });

  /**
   * Manages top-level game screens, chamber selection, and persisted settings.
   */
  class StateManager {
    constructor(config) {
      this.config = config;
      this.screen = "TITLE"; // "TITLE" | "CHAMBER" | "SETTINGS" | "EXITED"
      this.returnScreen = "TITLE";
      this.currentLevelIndex = 0;
      this.azimuthDeg = 340.0;
      this.elapsedSeconds = 0;
      this.scoreManager = null;
      this.settings = this._loadSettings();
      this._listeners = new Set();
    }

    _loadSettings() {
      try {
        const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
        if (!raw) return { ...DEFAULT_SETTINGS };
        return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
      } catch (_err) {
        return { ...DEFAULT_SETTINGS };
      }
    }

    _saveSettings() {
      try {
        if (global.localStorage) {
          global.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
        }
      } catch (_err) {
        // Ignore storage quota / privacy mode errors
      }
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
      if (nextScreen === "SETTINGS" && this.screen !== "SETTINGS") {
        this.returnScreen = this.screen === "EXITED" ? "TITLE" : this.screen;
      }
      this.screen = nextScreen;
      this._notify();
    }

    setLevelIndex(index) {
      const clamped = Math.max(0, Math.min(this.config.levels.length - 1, index));
      if (this.currentLevelIndex === clamped) return;
      this.currentLevelIndex = clamped;
      this._notify();
    }

    updateSettings(partial) {
      this.settings = { ...this.settings, ...partial };
      this._saveSettings();
      this._notify();
    }

    resetSettings() {
      this.settings = { ...DEFAULT_SETTINGS };
      this._saveSettings();
      this._notify();
    }

    getCurrentLevel() {
      return this.config.levels[this.currentLevelIndex];
    }

    getSnapshot() {
      return {
        screen: this.screen,
        returnScreen: this.returnScreen,
        level: this.getCurrentLevel(),
        levelIndex: this.currentLevelIndex,
        totalLevels: this.config.totalLevels,
        azimuthDeg: this.azimuthDeg,
        elapsedSeconds: this.elapsedSeconds,
        scoreManager: this.scoreManager,
        settings: { ...this.settings }
      };
    }
  }

  ns.StateManager = StateManager;
})(window);
