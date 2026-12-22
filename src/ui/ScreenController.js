(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Binds DOM controls, HUD telemetry, and screen overlays to StateManager.
   */
  class ScreenController {
    constructor(stateManager) {
      this.state = stateManager;
      this.els = {
        titleOverlay: document.getElementById("title-overlay"),
        chamberFooter: document.getElementById("chamber-footer"),
        btnEnter: document.getElementById("btn-enter-chamber"),
        btnTitle: document.getElementById("btn-back-title"),
        hudLevel: document.getElementById("hud-level"),
        hudAzimuth: document.getElementById("hud-azimuth"),
        hudTemp: document.getElementById("hud-temp"),
        statusMessage: document.getElementById("status-message")
      };

      this._bindEvents();
      this.state.onChange((snapshot) => this.sync(snapshot));
      this.sync(this.state.getSnapshot());
    }

    _bindEvents() {
      this.els.btnEnter.addEventListener("click", () => {
        this.state.setScreen("CHAMBER");
      });

      this.els.btnTitle.addEventListener("click", () => {
        this.state.setScreen("TITLE");
      });
    }

    sync(snapshot) {
      const isTitle = snapshot.screen === "TITLE";
      this.els.titleOverlay.classList.toggle("hidden", !isTitle);
      this.els.chamberFooter.classList.toggle("hidden", isTitle);

      const levelNum = String(snapshot.level.id).padStart(2, "0");
      const totalNum = String(snapshot.totalLevels).padStart(2, "0");
      this.els.hudLevel.textContent = `${levelNum} / ${totalNum}`;
      this.els.hudAzimuth.textContent = `${snapshot.azimuthDeg.toFixed(1).padStart(5, "0")}°`;
      this.els.hudTemp.textContent = `${snapshot.level.targetTemp.toLocaleString()}°C`;
      this.els.statusMessage.textContent =
        `Chamber ${levelNum} (${snapshot.level.name}) — Phase 01 Survey Viewport Active`;
    }
  }

  ns.ScreenController = ScreenController;
})(window);
