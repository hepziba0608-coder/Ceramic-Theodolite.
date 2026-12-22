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
    const laserSystem = new ns.LaserSystem();
    let activeBeams = [];

    const bounds = renderer.getChamberBounds();
    const player = new ns.Player({
      x: Math.round((bounds.minX + bounds.maxX) * 0.2),
      y: Math.round((bounds.minY + bounds.maxY) * 0.5)
    });
    const theodolite = new ns.Theodolite({
      id: "THEODOLITE-A",
      x: Math.round((bounds.minX + bounds.maxX) * 0.35),
      y: Math.round((bounds.minY + bounds.maxY) * 0.54),
      azimuthDeg: 345
    });
    const targets = [
      new ns.Target({
        id: "TGT-01",
        label: "Bisque Amphora",
        x: Math.round((bounds.minX + bounds.maxX) * 0.74),
        y: Math.round((bounds.minY + bounds.maxY) * 0.42)
      })
    ];

    function syncAzimuthHud() {
      stateManager.azimuthDeg = theodolite.azimuthDeg;
      screenController.els.hudAzimuth.textContent =
        `${theodolite.azimuthDeg.toFixed(1).padStart(5, "0")}°`;
    }

    function getCanvasPoint(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }

    canvas.addEventListener("pointerdown", (e) => {
      if (stateManager.screen !== "CHAMBER") return;
      const pt = getCanvasPoint(e);
      theodolite.isDragging = true;
      theodolite.aimAt(pt.x, pt.y);
      syncAzimuthHud();
    });

    canvas.addEventListener("pointermove", (e) => {
      if (stateManager.screen !== "CHAMBER") return;
      const pt = getCanvasPoint(e);
      theodolite.isHovered = theodolite.containsPoint(pt.x, pt.y);
      if (theodolite.isDragging) {
        theodolite.aimAt(pt.x, pt.y);
        syncAzimuthHud();
      }
    });

    global.addEventListener("pointerup", () => {
      theodolite.isDragging = false;
    });

    canvas.addEventListener(
      "wheel",
      (e) => {
        if (stateManager.screen !== "CHAMBER") return;
        e.preventDefault();
        const step = e.shiftKey ? 1 : 5;
        theodolite.rotateBy(e.deltaY > 0 ? step : -step);
        syncAzimuthHud();
      },
      { passive: false }
    );

    const vernierBindings = [
      ["btn-rot-ccw-15", () => theodolite.rotateBy(-15)],
      ["btn-rot-ccw-1", () => theodolite.rotateBy(-1)],
      ["btn-rot-snap", () => theodolite.snapToStep(15)],
      ["btn-rot-cw-1", () => theodolite.rotateBy(1)],
      ["btn-rot-cw-15", () => theodolite.rotateBy(15)]
    ];
    for (const [id, action] of vernierBindings) {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener("click", () => {
          action();
          syncAzimuthHud();
        });
      }
    }

    syncAzimuthHud();
    global.addEventListener("resize", () => renderer.resize());

    const loop = new ns.GameLoop(
      (dt) => {
        if (stateManager.settings.emberAnimation) {
          stateManager.elapsedSeconds += dt;
        }

        if (stateManager.screen === "CHAMBER") {
          player.update(dt, inputManager.getMovementVector(), renderer.getChamberBounds());
          const rot = inputManager.getRotationInput();
          if (rot.dir !== 0) {
            const speed = rot.fine ? 18 : 75;
            theodolite.rotateBy(rot.dir * speed * dt);
            syncAzimuthHud();
          }
          theodolite.update(dt, player);
          activeBeams = laserSystem.update(dt, [theodolite], targets, [], renderer.getChamberBounds());
          for (const tgt of targets) {
            if (theodolite.isPointInScope(tgt.x, tgt.y) && tgt.fogCover < 0.75) {
              tgt.identified = true;
            }
          }
        }
      },
      () => {
        const snapshot = stateManager.getSnapshot();
        snapshot.player = player;
        snapshot.theodolite = theodolite;
        snapshot.targets = targets;
        snapshot.laserSystem = laserSystem;
        snapshot.beams = activeBeams;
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
