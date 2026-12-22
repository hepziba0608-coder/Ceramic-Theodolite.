(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Binds DOM controls, Main Menu, Settings, Exit screen, and HUD telemetry.
   */
  class ScreenController {
    constructor(stateManager) {
      this.state = stateManager;
      this.els = {
        titleOverlay: document.getElementById("title-overlay"),
        settingsOverlay: document.getElementById("settings-overlay"),
        exitOverlay: document.getElementById("exit-overlay"),
        completeOverlay: document.getElementById("complete-overlay"),
        completeHeading: document.getElementById("complete-heading"),
        completeSummary: document.getElementById("complete-summary"),
        btnReplayLevel: document.getElementById("btn-replay-level"),
        btnNextLevel: document.getElementById("btn-next-level"),
        chamberFooter: document.getElementById("chamber-footer"),
        btnPlay: document.getElementById("btn-play"),
        btnSettings: document.getElementById("btn-settings"),
        btnExit: document.getElementById("btn-exit"),
        btnHudSettings: document.getElementById("btn-hud-settings"),
        btnTitle: document.getElementById("btn-back-title"),
        btnSettingsReset: document.getElementById("btn-settings-reset"),
        btnSettingsBack: document.getElementById("btn-settings-back"),
        btnReopen: document.getElementById("btn-reopen"),
        optAudio: document.getElementById("opt-audio"),
        optEmber: document.getElementById("opt-ember"),
        optGrid: document.getElementById("opt-grid"),
        optTempUnit: document.getElementById("opt-temp-unit"),
        levelPills: Array.from(document.querySelectorAll(".level-pill[data-level-index]")),
        hudLevel: document.getElementById("hud-level"),
        hudAzimuth: document.getElementById("hud-azimuth"),
        hudTimer: document.getElementById("hud-timer"),
        hudScore: document.getElementById("hud-score"),
        hudTemp: document.getElementById("hud-temp"),
        menuProgress: document.getElementById("menu-progress"),
        statusMessage: document.getElementById("status-message")
      };

      this._bindEvents();
      this.state.onChange((snapshot) => this.sync(snapshot));
      this.sync(this.state.getSnapshot());
    }

    _bindEvents() {
      this.els.btnPlay.addEventListener("click", () => {
        this.state.setScreen("CHAMBER");
      });

      this.els.btnSettings.addEventListener("click", () => {
        this.state.setScreen("SETTINGS");
      });

      this.els.btnHudSettings.addEventListener("click", () => {
        this.state.setScreen("SETTINGS");
      });

      this.els.btnExit.addEventListener("click", () => {
        this.state.setScreen("EXITED");
        try {
          global.close();
        } catch (_err) {
          // Browsers block window.close() on user-opened tabs; exit-overlay provides clean fallback.
        }
      });

      this.els.btnReopen.addEventListener("click", () => {
        this.state.setScreen("TITLE");
      });

      this.els.btnTitle.addEventListener("click", () => {
        this.state.setScreen("TITLE");
      });

      this.els.btnSettingsBack.addEventListener("click", () => {
        this.state.setScreen(this.state.returnScreen || "TITLE");
      });

      this.els.btnSettingsReset.addEventListener("click", () => {
        this.state.resetSettings();
      });

      this.els.optAudio.addEventListener("change", (e) => {
        this.state.updateSettings({ audioEnabled: e.target.checked });
      });

      this.els.optEmber.addEventListener("change", (e) => {
        this.state.updateSettings({ emberAnimation: e.target.checked });
      });

      this.els.optGrid.addEventListener("change", (e) => {
        this.state.updateSettings({ highContrastGrid: e.target.checked });
      });

      this.els.optTempUnit.addEventListener("change", (e) => {
        this.state.updateSettings({ tempUnit: e.target.value });
      });

      for (const pill of this.els.levelPills) {
        pill.addEventListener("click", () => {
          const idx = Number(pill.dataset.levelIndex);
          if (!Number.isNaN(idx)) {
            this.state.setLevelIndex(idx);
          }
        });
      }
    }

    sync(snapshot) {
      this.els.titleOverlay.classList.toggle("hidden", snapshot.screen !== "TITLE");
      this.els.settingsOverlay.classList.toggle("hidden", snapshot.screen !== "SETTINGS");
      this.els.exitOverlay.classList.toggle("hidden", snapshot.screen !== "EXITED");
      this.els.completeOverlay.classList.toggle("hidden", snapshot.screen !== "COMPLETE");
      this.els.chamberFooter.classList.toggle("hidden", snapshot.screen !== "CHAMBER");

      this.els.optAudio.checked = snapshot.settings.audioEnabled;
      this.els.optEmber.checked = snapshot.settings.emberAnimation;
      this.els.optGrid.checked = snapshot.settings.highContrastGrid;
      this.els.optTempUnit.value = snapshot.settings.tempUnit;

      for (const pill of this.els.levelPills) {
        pill.classList.toggle("active", Number(pill.dataset.levelIndex) === snapshot.levelIndex);
      }

      const levelNum = String(snapshot.level.id).padStart(2, "0");
      const totalNum = String(snapshot.totalLevels).padStart(2, "0");
      this.els.hudLevel.textContent = `${levelNum} / ${totalNum}`;
      this.els.hudAzimuth.textContent = `${snapshot.azimuthDeg.toFixed(1).padStart(5, "0")}°`;

      if (snapshot.scoreManager) {
        this.els.hudScore.textContent = snapshot.scoreManager.getTotalScore().toLocaleString();
        this.els.menuProgress.textContent =
          `Progress: ${snapshot.scoreManager.getCompletedCount()} / ${snapshot.totalLevels} Chambers • Total Score: ${snapshot.scoreManager.getTotalScore().toLocaleString()}`;
        for (const pill of this.els.levelPills) {
          const idx = Number(pill.dataset.levelIndex);
          const rec = snapshot.scoreManager.getLevelRecord(idx + 1);
          pill.classList.toggle("completed", Boolean(rec && rec.completed));
        }
      }

      const tempVal = snapshot.settings.tempUnit === "F"
        ? Math.round(snapshot.level.targetTemp * 9 / 5 + 32)
        : snapshot.level.targetTemp;
      const unitLabel = snapshot.settings.tempUnit === "F" ? "°F" : "°C";
      this.els.hudTemp.textContent = `${tempVal.toLocaleString()}${unitLabel}`;

      this.els.statusMessage.textContent =
        `Chamber ${levelNum} (${snapshot.level.name}) — Survey Viewport Active`;
    }
  }

  ns.ScreenController = ScreenController;
})(window);
