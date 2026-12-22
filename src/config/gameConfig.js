(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Core game configuration and 5-level hard-difficulty campaign metadata.
   */
  ns.GAME_CONFIG = Object.freeze({
    code: "G1477",
    title: "Ceramic Theodolite",
    difficulty: "HARD",
    totalLevels: 5,
    phase: 1,
    defaultCanvas: {
      width: 1120,
      height: 680
    },
    levels: [
      { id: 1, name: "Bisque Calibration", targetTemp: 1180, moveBudget: 8 },
      { id: 2, name: "Celadon Refraction", targetTemp: 1240, moveBudget: 9 },
      { id: 3, name: "Cross-Draft Kiln", targetTemp: 1280, moveBudget: 10 },
      { id: 4, name: "Cobalt Resonance", targetTemp: 1310, moveBudget: 11 },
      { id: 5, name: "The Master Kiln", targetTemp: 1350, moveBudget: 12 }
    ]
  });
})(window);
