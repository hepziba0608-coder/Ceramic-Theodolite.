# Ceramic Theodolite (G1477) — 20-Phase Development Plan

**Genre:** 2D Strategy Puzzle Game  
**Theme:** Professional Pottery-Kiln & Geodetic Surveying Workshop  
**Difficulty:** Hard (5 handcrafted levels)  
**Code:** G1477

---

## Core Concept
In **Ceramic Theodolite (G1477)**, the player is a master kiln-surveyor calibrating precision optical **theodolites** inside high-temperature ceramic firing chambers. Using angular sighting lines, refractive glaze prisms, kiln-shelf baffles, and thermal-draft reflectors, the player must route calibrated survey beams to fire **bisque vessels** at exact target temperatures and angles within strict move/turn and thermal-budget constraints.

---

## Visual & Audio Aesthetic (Pottery-Kiln Theme)
- **Primary Palette:**
  - Kiln Charcoal (`#161210`) & Soot Slate (`#221C18`) — deep chamber backgrounds
  - Terracotta Clay (`#C85A32`) & Burnt Sienna (`#9E3F20`) — structural tiles & UI accents
  - Kiln Ember (`#FF7B29`) & Molten Gold (`#F4B942`) — active survey beams & firing indicators
  - Bisque Cream (`#EFE3D0`) & Raw Kaolin (`#D8C8B4`) — typography & unglazed vessels
  - Celadon Glaze (`#4E8C7C`) & Cobalt Oxide (`#2F5D8A`) — optical prisms & calibrated targets

---

## 20 Development Phases

### Phase 01 — Project Setup *(Current Phase)*
- Initialize repository, `.gitignore`, and `README.md`.
- Establish clean modular folder structure (`src/core`, `src/config`, `src/render`, `src/ui`, `styles/`).
- Implement pottery-kiln CSS theme, `index.html`, and basic 2D Canvas game screen with kiln backdrop, survey reticle, and HUD shell.

### Phase 02 — Grid & Chamber Coordinate System
- Implement the 2D isometric/orthographic kiln chamber grid model.
- Add coordinate mapping (world-to-screen, screen-to-grid) and responsive canvas scaling.
- Render kiln-brick borders, tile coordinates, and hover cell highlights.

### Phase 03 — Theodolite Entity & Angular Sighting
- Create the `Theodolite` entity with discrete/fine azimuth angles (e.g., 15°/30°/45° increments).
- Implement interactive rotation controls (click-drag, wheel, or Q/E keys) and brass vernier dial rendering.

### Phase 04 — Optical Beam Raycasting Engine
- Build deterministic 2D raycasting across the kiln grid.
- Support beam origin, segment tracing, wall termination, and real-time preview lines.

### Phase 05 — Ceramic Vessels & Firing Targets
- Implement `Vessel` entities (Amphora, Celadon Bowl, Stoneware Urn, Porcelain Vase) with required beam angle/thermal energy states.
- Render unglazed bisque vs. fired glazed states with ember glow transitions.

### Phase 06 — Kiln Baffles, Mirrors & Glaze Prisms
- Add optical/structural puzzle elements:
  - **Firebrick Baffle** (opaque blocker)
  - **Speculum Mirror** (reflective surface)
  - **Celadon Prism** (refracts/splits beam into dual angles)
- Implement ray-object interaction rules.

### Phase 07 — Thermal Drafts & Kiln Heat Zones
- Introduce thermal zones (Low-Fire, Mid-Fire, High-Fire) on the kiln floor.
- Beams passing through heat zones gain or lose thermal intensity, required to match vessel firing specs.

### Phase 08 — Turn / Calibration Move Budget & Undo Stack
- Enforce strict move/rotation budgets per level (hard difficulty).
- Implement full undo/redo command history and level reset.

### Phase 09 — Level Data Schema & Loader (5-Level Campaign)
- Design JSON/JS level schema supporting grid dimensions, placed entities, budgets, and par scores.
- Build `LevelManager` for loading, validating, and transitioning between Levels 1–5.

### Phase 10 — Level 1: *Bisque Calibration* (Hard)
- Build Level 1 introducing multi-angle theodolite sighting around staggered firebrick baffles with a tight 8-move budget.

### Phase 11 — Level 2: *Celadon Refraction* (Hard)
- Build Level 2 requiring dual-target simultaneous firing using a Celadon Prism split and Speculum Mirror bounce.

### Phase 12 — Level 3: *Cross-Draft Kiln* (Hard)
- Build Level 3 combining thermal draft zones with order-dependent vessel firing and obstructive kiln pillars.

### Phase 13 — Level 4: *Cobalt Resonance* (Hard)
- Build Level 4 featuring dual theodolites whose beams must cross at exact phase/thermal thresholds without over-firing fragile porcelain.

### Phase 14 — Level 5: *The Master Kiln (G1477)* (Hard)
- Build the capstone Level 5 combining all mechanics: dual theodolites, prisms, thermal zones, movable kiln-shelves, and strict par calibration.

### Phase 15 — Interactive Kiln-Shelf & Prism Placement
- Allow players to reposition designated movable kiln-shelves and glaze prisms within constrained slots.
- Add drag-and-drop / click-to-place feedback with invalid-placement indicators.

### Phase 16 — Particle Effects & Kiln Atmosphere
- Add subtle rising kiln embers, heat-shimmer, beam spark bursts on target lock, and glaze-cooling animations.

### Phase 17 — Procedural Web Audio Soundscape
- Synthesize subtle, mute-able Web Audio API SFX: brass theodolite clicks, ceramic chimes, kiln rumble, and firing confirmation tones.

### Phase 18 — Campaign Progression, Save State & Scoring
- Persist level completion, star/par ratings, and best move counts in `localStorage`.
- Build Level Select modal/screen showing all 5 levels and mastery badges.

### Phase 19 — Tutorial Overlays, Vernier Tooltips & Accessibility
- Add concise in-game surveyor field-notes, keyboard shortcuts (`R` reset, `Z` undo, `Space` fire/verify), and high-contrast reticle options.

### Phase 20 — Final Polish, Balance Tuning & Release Build
- Playtest and tune all 5 hard levels for solvability and strict challenge.
- Performance profiling, final bug fixes, and release documentation.
