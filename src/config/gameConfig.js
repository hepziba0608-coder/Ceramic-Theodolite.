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
    phase: 13,
    defaultCanvas: {
      width: 1120,
      height: 680
    },
    levels: [
      { id: 1, name: "The First Sight", targetTemp: 1180, parTime: 35 },
      { id: 2, name: "Rotating Scopes", targetTemp: 1240, parTime: 50 },
      { id: 3, name: "The Broken Viaduct", targetTemp: 1280, parTime: 65 },
      { id: 4, name: "The Drifting Fog", targetTemp: 1310, parTime: 75 },
      { id: 5, name: "The Final Calibration", targetTemp: 1350, parTime: 95 }
    ]
  });
})(window);
