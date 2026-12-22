(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Loads level blueprints, tracks active instruments, and evaluates completion.
   */
  class LevelManager {
    constructor(levelData) {
      this.levelData = levelData;
      this.currentIndex = 0;
      this.playerStart = { x: 160, y: 340 };
      this.theodolites = [];
      this.targets = [];
      this.obstacles = [];
      this.bridges = [];
      this.thermalCracks = [];
      this.fog = [];
      this.activeTheodoliteIndex = 0;
      this.levelComplete = false;
      this.levelTime = 0;
      this.hint = "";
    }

    loadLevel(index, player, fogSystem) {
      const clamped = Math.max(0, Math.min(this.levelData.length - 1, index));
      this.currentIndex = clamped;
      const bp = this.levelData[clamped];

      this.playerStart = { ...bp.playerStart };
      if (player) {
        player.x = bp.playerStart.x;
        player.y = bp.playerStart.y;
        player.vx = 0;
        player.vy = 0;
      }

      this.theodolites = bp.theodolites.map((t, i) =>
        new ns.Theodolite({ ...t, isSelected: i === 0 })
      );
      this.targets = bp.targets.map((t) => new ns.Target(t));
      this.obstacles = bp.obstacles.map((o) => new ns.Obstacle(o));
      this.bridges = bp.bridges.map((b) => new ns.LaserBridge(b));
      this.thermalCracks = bp.thermalCracks.map((c) => new ns.ThermalCrack(c));
      this.fog = bp.fog || [];

      if (fogSystem) {
        fogSystem.setClouds(this.fog);
      }

      this.activeTheodoliteIndex = 0;
      this.levelComplete = false;
      this.levelTime = 0;
      this.hint = bp.hint || "";
    }

    getActiveTheodolite() {
      return this.theodolites[this.activeTheodoliteIndex] || null;
    }

    selectTheodolite(index) {
      if (index < 0 || index >= this.theodolites.length) return;
      this.activeTheodoliteIndex = index;
      this.theodolites.forEach((t, i) => {
        t.isSelected = i === index;
      });
    }

    cycleTheodolite() {
      if (this.theodolites.length <= 1) return;
      this.selectTheodolite((this.activeTheodoliteIndex + 1) % this.theodolites.length);
    }

    isAllTargetsAligned() {
      return this.targets.length > 0 && this.targets.every((t) => t.aligned);
    }
  }

  ns.LevelManager = LevelManager;
})(window);
