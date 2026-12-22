(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Blueprints for the 5 hard-difficulty Ceramic Theodolite chambers.
   */
  ns.LEVEL_DATA = [
    {
      id: 1,
      name: "The First Sight",
      hint: "Sweep the scope to identify both bisque vessels, then align the laser around the firebrick baffle.",
      playerStart: { x: 160, y: 340 },
      theodolites: [
        { id: "THEO-1A", x: 250, y: 340, azimuthDeg: 25, fovDeg: 28, scopeRange: 720 }
      ],
      targets: [
        { id: "TGT-1A", label: "Bisque Amphora", x: 840, y: 170, radius: 24 },
        { id: "TGT-1B", label: "Kiln Chalice", x: 860, y: 510, radius: 24 }
      ],
      obstacles: [
        { id: "PIL-1A", kind: "pillar", x: 520, y: 275, w: 64, h: 130 }
      ],
      bridges: [],
      fog: [],
      thermalCracks: []
    }
  ];
})(window);
