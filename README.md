# Ceramic Theodolite (G1477)

A 2D strategy puzzle game set in a master pottery-kiln & geodetic surveying workshop. Calibrate precision brass theodolites, refract optical beams through celadon glaze prisms, and fire delicate ceramic vessels across 5 hard-difficulty kiln chambers.

## Project Structure

```text
hard/
├── index.html                 # Main application entry point
├── plan.md                    # 20-phase development roadmap
├── README.md                  # Project overview & setup
├── styles/
│   └── main.css               # Pottery-kiln UI theme & layout
└── src/
    ├── main.js                # Game bootstrapper
    ├── config/
    │   ├── theme.js           # Kiln color palette & visual tokens
    │   └── gameConfig.js      # Core constants & 5-level campaign metadata
    ├── core/
    │   ├── GameLoop.js        # Fixed/delta-time requestAnimationFrame loop
    │   └── StateManager.js    # Screen & game state transitions
    ├── render/
    │   └── CanvasRenderer.js  # 2D Canvas kiln chamber & survey reticle renderer
    └── ui/
        └── ScreenController.js # Title overlay, HUD, and screen controls
```

## Running the Game (Phase 1)

Open `index.html` directly in any modern browser (Chrome, Edge, Firefox), or serve the folder with any static HTTP server.

## Current Status

- **Phase 01 — Project Setup:** Complete. Basic game screen, pottery-kiln theme, clean modular architecture, and 20-phase roadmap (`plan.md`) are in place.
