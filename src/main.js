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
    const scoreManager = new ns.ScoreManager();
    stateManager.scoreManager = scoreManager;
    const inputManager = new ns.InputManager(global);
    const renderer = new ns.CanvasRenderer(canvas, ns.THEME);
    const screenController = new ns.ScreenController(stateManager);
    const laserSystem = new ns.LaserSystem();
    const fogSystem = new ns.FogSystem();
    const audioSystem = new ns.AudioSystem();
    audioSystem.setEnabled(stateManager.settings.audioEnabled);
    const levelManager = new ns.LevelManager(ns.LEVEL_DATA);
    let activeBeams = [];
    let thermalHits = 0;

    stateManager.onChange((snapshot) => {
      audioSystem.setEnabled(snapshot.settings.audioEnabled);
    });

    const player = new ns.Player({ x: 160, y: 340 });

    function loadActiveLevel(index) {
      const safeIndex = Math.max(0, Math.min(ns.LEVEL_DATA.length - 1, index));
      stateManager.setLevelIndex(safeIndex);
      levelManager.loadLevel(safeIndex, player, fogSystem);
      activeBeams = [];
      thermalHits = 0;
      screenController.els.hudTimer.textContent = "00.0s";
      syncAzimuthHud();
    }

    function syncAzimuthHud() {
      const activeTheo = levelManager.getActiveTheodolite();
      if (!activeTheo) return;
      stateManager.azimuthDeg = activeTheo.azimuthDeg;
      screenController.els.hudAzimuth.textContent =
        `${activeTheo.azimuthDeg.toFixed(1).padStart(5, "0")}°`;
    }

    function getCanvasPoint(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }

    loadActiveLevel(0);

    screenController.els.btnPlay.addEventListener("click", () => {
      audioSystem.unlock();
      loadActiveLevel(stateManager.currentLevelIndex);
    });

    const btnReset = document.getElementById("btn-reset-level");
    if (btnReset) {
      btnReset.addEventListener("click", () => {
        if (stateManager.screen === "CHAMBER" || stateManager.screen === "COMPLETE") {
          loadActiveLevel(levelManager.currentIndex);
          stateManager.setScreen("CHAMBER");
        }
      });
    }

    screenController.els.btnReplayLevel.addEventListener("click", () => {
      loadActiveLevel(levelManager.currentIndex);
      stateManager.setScreen("CHAMBER");
    });

    screenController.els.btnNextLevel.addEventListener("click", () => {
      const nextIdx = (levelManager.currentIndex + 1) % ns.LEVEL_DATA.length;
      loadActiveLevel(nextIdx);
      stateManager.setScreen("CHAMBER");
    });

    canvas.addEventListener("pointerdown", (e) => {
      if (stateManager.screen !== "CHAMBER") return;
      const pt = getCanvasPoint(e);
      // Allow clicking a reachable theodolite to select it
      for (let i = 0; i < levelManager.theodolites.length; i++) {
        const t = levelManager.theodolites[i];
        if (t.containsPoint(pt.x, pt.y)) {
          levelManager.selectTheodolite(i);
          syncAzimuthHud();
          break;
        }
      }
      const activeTheo = levelManager.getActiveTheodolite();
      if (activeTheo && activeTheo.canOperate()) {
        audioSystem.unlock();
        audioSystem.playVernierClick();
        activeTheo.isDragging = true;
        activeTheo.aimAt(pt.x, pt.y);
        syncAzimuthHud();
      }
    });

    canvas.addEventListener("pointermove", (e) => {
      if (stateManager.screen !== "CHAMBER") return;
      const pt = getCanvasPoint(e);
      for (const t of levelManager.theodolites) {
        t.isHovered = t.containsPoint(pt.x, pt.y);
      }
      const activeTheo = levelManager.getActiveTheodolite();
      if (activeTheo && activeTheo.isDragging && activeTheo.canOperate()) {
        activeTheo.aimAt(pt.x, pt.y);
        syncAzimuthHud();
      }
    });

    global.addEventListener("pointerup", () => {
      for (const t of levelManager.theodolites) {
        t.isDragging = false;
      }
    });

    canvas.addEventListener(
      "wheel",
      (e) => {
        if (stateManager.screen !== "CHAMBER") return;
        e.preventDefault();
        const activeTheo = levelManager.getActiveTheodolite();
        if (!activeTheo) return;
        const step = e.shiftKey ? 1 : 5;
        activeTheo.rotateBy(e.deltaY > 0 ? step : -step);
        syncAzimuthHud();
      },
      { passive: false }
    );

    global.addEventListener("keydown", (e) => {
      if (stateManager.screen !== "CHAMBER") return;
      if (e.code === "Tab") {
        e.preventDefault();
        levelManager.cycleTheodolite();
        syncAzimuthHud();
      } else if (e.code === "KeyR") {
        loadActiveLevel(levelManager.currentIndex);
      }
    });

    const vernierBindings = [
      ["btn-rot-ccw-15", (t) => t.rotateBy(-15)],
      ["btn-rot-ccw-1", (t) => t.rotateBy(-1)],
      ["btn-rot-snap", (t) => t.snapToStep(15)],
      ["btn-rot-cw-1", (t) => t.rotateBy(1)],
      ["btn-rot-cw-15", (t) => t.rotateBy(15)]
    ];
    for (const [id, action] of vernierBindings) {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener("click", () => {
          const activeTheo = levelManager.getActiveTheodolite();
          if (!activeTheo) return;
          action(activeTheo);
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
          levelManager.levelTime += dt;
          screenController.els.hudTimer.textContent =
            `${levelManager.levelTime.toFixed(1).padStart(4, "0")}s`;
          const chamberBounds = renderer.getChamberBounds();
          player.update(
            dt,
            inputManager.getMovementVector(),
            chamberBounds,
            levelManager.obstacles,
            levelManager.bridges
          );

          // Thermal crack hazard check
          for (const crack of levelManager.thermalCracks) {
            if (crack.hitsPoint(player.x, player.y)) {
              thermalHits++;
              audioSystem.playThermalHazard();
              player.x = levelManager.playerStart.x;
              player.y = levelManager.playerStart.y;
              player.vx = 0;
              player.vy = 0;
              break;
            }
          }

          // Auto-select nearby theodolite when player walks up to it
          for (let i = 0; i < levelManager.theodolites.length; i++) {
            const t = levelManager.theodolites[i];
            t.update(dt, player);
            if (t.isPlayerNear && !levelManager.getActiveTheodolite().isDragging) {
              levelManager.selectTheodolite(i);
            }
          }

          const activeTheo = levelManager.getActiveTheodolite();
          const rot = inputManager.getRotationInput();
          if (activeTheo && activeTheo.canOperate() && rot.dir !== 0) {
            const speed = rot.fine ? 18 : 75;
            activeTheo.rotateBy(rot.dir * speed * dt);
            syncAzimuthHud();
          }

          fogSystem.update(dt, chamberBounds, levelManager.targets);

          for (const tgt of levelManager.targets) {
            for (const t of levelManager.theodolites) {
              if (t.isPointInScope(tgt.x, tgt.y) && tgt.fogCover < 0.75) {
                tgt.identified = true;
              }
            }
          }

          const prevAligned = levelManager.targets.map((t) => t.aligned);
          activeBeams = laserSystem.update(
            dt,
            levelManager.theodolites,
            levelManager.targets,
            levelManager.obstacles,
            chamberBounds
          );
          for (let i = 0; i < levelManager.targets.length; i++) {
            if (!prevAligned[i] && levelManager.targets[i].aligned) {
              audioSystem.playTargetLock();
            }
          }

          for (const bridge of levelManager.bridges) {
            bridge.update(dt, levelManager.targets);
          }

          if (!levelManager.levelComplete && levelManager.isAllTargetsAligned()) {
            levelManager.levelComplete = true;
            audioSystem.playChamberComplete();
            const lvl = stateManager.getCurrentLevel();
            const result = scoreManager.recordCompletion(
              lvl.id,
              lvl.parTime,
              levelManager.levelTime,
              thermalHits
            );
            screenController.els.completeHeading.textContent = `Chamber 0${lvl.id}: ${lvl.name}`;
            screenController.els.completeSummary.textContent =
              `Score: ${result.score} (Best: ${result.bestScore}) • Time: ${levelManager.levelTime.toFixed(1)}s (Par ${lvl.parTime}s)`;
            stateManager.setScreen("COMPLETE");
          }
        }
      },
      () => {
        const snapshot = stateManager.getSnapshot();
        snapshot.player = player;
        snapshot.theodolites = levelManager.theodolites;
        snapshot.targets = levelManager.targets;
        snapshot.obstacles = levelManager.obstacles;
        snapshot.bridges = levelManager.bridges;
        snapshot.thermalCracks = levelManager.thermalCracks;
        snapshot.fogSystem = fogSystem;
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
