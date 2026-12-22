(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Application entry point for Ceramic Theodolite (G1477).
   */
  function bootstrap() {
    const canvas = document.getElementById("game-canvas");
    if (!canvas) {
      throw new Error("Missing #game-canvas element.");
    }

    const stateManager = new ns.StateManager(ns.GAME_CONFIG);
    const renderer = new ns.CanvasRenderer(canvas, ns.THEME);
    const screenController = new ns.ScreenController(stateManager);

    global.addEventListener("resize", () => renderer.resize());

    const loop = new ns.GameLoop(
      (dt) => {
        stateManager.elapsedSeconds += dt;
        // Gentle idle azimuth oscillation on title/preview screen in Phase 1
        stateManager.azimuthDeg = 340 + Math.sin(stateManager.elapsedSeconds * 0.6) * 18;
        screenController.els.hudAzimuth.textContent =
          `${stateManager.azimuthDeg.toFixed(1).padStart(5, "0")}°`;
      },
      () => {
        renderer.render(stateManager.getSnapshot());
      }
    );

    loop.start();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})(window);
