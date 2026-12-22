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
    const inputManager = new ns.InputManager(global);
    const renderer = new ns.CanvasRenderer(canvas, ns.THEME);
    const screenController = new ns.ScreenController(stateManager);

    const bounds = renderer.getChamberBounds();
    const player = new ns.Player({
      x: Math.round((bounds.minX + bounds.maxX) * 0.2),
      y: Math.round((bounds.minY + bounds.maxY) * 0.5)
    });

    global.addEventListener("resize", () => renderer.resize());

    const loop = new ns.GameLoop(
      (dt) => {
        if (stateManager.settings.emberAnimation) {
          stateManager.elapsedSeconds += dt;
          stateManager.azimuthDeg = 340 + Math.sin(stateManager.elapsedSeconds * 0.6) * 18;
          screenController.els.hudAzimuth.textContent =
            `${stateManager.azimuthDeg.toFixed(1).padStart(5, "0")}°`;
        }

        if (stateManager.screen === "CHAMBER") {
          player.update(dt, inputManager.getMovementVector(), renderer.getChamberBounds());
        }
      },
      () => {
        const snapshot = stateManager.getSnapshot();
        snapshot.player = player;
        renderer.render(snapshot);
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
