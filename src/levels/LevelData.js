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
    },
    {
      id: 2,
      name: "Rotating Scopes",
      hint: "Calibrate both THEO-2A and THEO-2B (walk near or press Tab) around the staggered firebrick baffles.",
      playerStart: { x: 130, y: 340 },
      theodolites: [
        { id: "THEO-2A", x: 220, y: 185, azimuthDeg: 10, fovDeg: 24, scopeRange: 760 },
        { id: "THEO-2B", x: 220, y: 495, azimuthDeg: 350, fovDeg: 24, scopeRange: 760 }
      ],
      targets: [
        { id: "TGT-2A", label: "Celadon Bowl", x: 870, y: 140, radius: 22 },
        { id: "TGT-2B", label: "Stoneware Jar", x: 870, y: 340, radius: 22 },
        { id: "TGT-2C", label: "Cobalt Flask", x: 870, y: 540, radius: 22 }
      ],
      obstacles: [
        { id: "PIL-2A", kind: "pillar", x: 470, y: 180, w: 56, h: 120 },
        { id: "PIL-2B", kind: "pillar", x: 470, y: 375, w: 56, h: 120 },
        { id: "PIL-2C", kind: "pillar", x: 650, y: 245, w: 52, h: 190 }
      ],
      bridges: [],
      fog: [],
      thermalCracks: []
    },
    {
      id: 3,
      name: "The Broken Viaduct",
      hint: "Align TGT-3A from THEO-3A to extend the laser bridge, then cross the chasm to operate THEO-3B.",
      playerStart: { x: 130, y: 340 },
      theodolites: [
        { id: "THEO-3A", x: 240, y: 340, azimuthDeg: 15, fovDeg: 24, scopeRange: 780 },
        { id: "THEO-3B", x: 690, y: 340, azimuthDeg: 180, fovDeg: 24, scopeRange: 500, requiresProximity: true }
      ],
      targets: [
        { id: "TGT-3A", label: "Bridge Relay", x: 860, y: 170, radius: 22 },
        { id: "TGT-3B", label: "Porcelain Urn", x: 920, y: 520, radius: 22 }
      ],
      obstacles: [
        { id: "CHM-3A", kind: "chasm", x: 490, y: 40, w: 96, h: 600 },
        { id: "PIL-3A", kind: "pillar", x: 760, y: 380, w: 54, h: 120 },
        { id: "PIL-3B", kind: "pillar", x: 380, y: 410, w: 54, h: 140 }
      ],
      bridges: [
        { id: "BRG-3A", x: 490, y: 308, w: 96, h: 64, requiredTargetId: "TGT-3A" }
      ],
      fog: [],
      thermalCracks: []
    },
    {
      id: 4,
      name: "The Drifting Fog",
      hint: "Track targets through the drifting kiln-ash fog and lock all three vessels between fog passes.",
      playerStart: { x: 130, y: 340 },
      theodolites: [
        { id: "THEO-4A", x: 230, y: 200, azimuthDeg: 350, fovDeg: 22, scopeRange: 780 },
        { id: "THEO-4B", x: 230, y: 480, azimuthDeg: 10, fovDeg: 22, scopeRange: 780 }
      ],
      targets: [
        { id: "TGT-4A", label: "Ash-Glazed Urn", x: 860, y: 150, radius: 20 },
        { id: "TGT-4B", label: "Smoked Amphora", x: 760, y: 340, radius: 20 },
        { id: "TGT-4C", label: "Kaolin Vessel", x: 890, y: 530, radius: 20 }
      ],
      obstacles: [
        { id: "PIL-4A", kind: "pillar", x: 480, y: 220, w: 56, h: 110 },
        { id: "PIL-4B", kind: "pillar", x: 540, y: 380, w: 56, h: 120 }
      ],
      bridges: [],
      fog: [
        { x: 720, y: 180, radius: 135, vx: 38, vy: 28, density: 0.92 },
        { x: 840, y: 360, radius: 145, vx: -42, vy: 32, density: 0.92 },
        { x: 640, y: 480, radius: 130, vx: 34, vy: -36, density: 0.88 },
        { x: 500, y: 260, radius: 120, vx: -28, vy: -24, density: 0.82 }
      ],
      thermalCracks: []
    }
  ];
})(window);
