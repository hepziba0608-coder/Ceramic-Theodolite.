(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Renders the 2D pottery-kiln environment: refractory floor tiles,
   * staggered ceramic firebrick walls, firebox hearth, kiln shelves,
   * decorative pottery/cones, and ambient embers.
   */
  class KilnEnvironmentRenderer {
    constructor(theme) {
      this.theme = theme;
      this.wallThickness = 38;
      this.embers = this._createEmbers(28);
    }

    _createEmbers(count) {
      const list = [];
      for (let i = 0; i < count; i++) {
        list.push({
          seed: i * 1.73,
          xRatio: ((i * 37) % 100) / 100,
          speed: 0.04 + (i % 5) * 0.012,
          size: 1.4 + (i % 3) * 0.8
        });
      }
      return list;
    }

    render(ctx, width, height, snapshot) {
      const c = this.theme.colors;
      const t = snapshot.elapsedSeconds || 0;
      const animate = !snapshot.settings || snapshot.settings.emberAnimation;
      const wt = this.wallThickness;

      this._drawOuterStoneBase(ctx, width, height, c);
      this._drawCeramicFloor(ctx, width, height, wt, c, t, animate);
      this._drawFlueGrates(ctx, width, height, wt, c, t, animate);
      this._drawKilnShelvesAndPottery(ctx, width, height, wt, c);
      this._drawFirebrickWalls(ctx, width, height, wt, c);
      this._drawFireboxHearth(ctx, width, height, wt, c, t, animate);
      this._drawCornerPilasters(ctx, width, height, wt, c);
      if (animate) {
        this._drawAmbientEmbers(ctx, width, height, wt, c, t);
      }
    }

    _drawOuterStoneBase(ctx, w, h, c) {
      ctx.fillStyle = c.kilnCharcoal;
      ctx.fillRect(0, 0, w, h);
    }

    _drawCeramicFloor(ctx, w, h, wt, c, t, animate) {
      const innerX = wt;
      const innerY = wt;
      const innerW = w - wt * 2;
      const innerH = h - wt * 2;

      ctx.save();
      ctx.beginPath();
      ctx.rect(innerX, innerY, innerW, innerH);
      ctx.clip();

      // Base stoneware slab gradient
      const pulse = animate ? 0.05 * Math.sin(t * 1.4) : 0;
      const floorGrad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        30,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.65
      );
      floorGrad.addColorStop(0, `rgba(158, 63, 32, ${0.26 + pulse})`);
      floorGrad.addColorStop(0.45, "#261E19");
      floorGrad.addColorStop(1, "#1A1411");
      ctx.fillStyle = floorGrad;
      ctx.fillRect(innerX, innerY, innerW, innerH);

      // Alternating ceramic floor tiles
      const tileSize = 48;
      for (let x = innerX; x < innerX + innerW; x += tileSize) {
        for (let y = innerY; y < innerY + innerH; y += tileSize) {
          const ix = Math.floor((x - innerX) / tileSize);
          const iy = Math.floor((y - innerY) / tileSize);
          const checker = (ix + iy) % 2 === 0;
          ctx.fillStyle = checker
            ? "rgba(200, 90, 50, 0.055)"
            : "rgba(78, 140, 124, 0.035)";
          ctx.fillRect(x + 2, y + 2, tileSize - 4, tileSize - 4);

          // Subtle kiln-baked tile bevel
          ctx.strokeStyle = "rgba(239, 227, 208, 0.035)";
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 2.5, y + 2.5, tileSize - 5, tileSize - 5);
        }
      }

      // Inner wall drop-shadow onto floor
      const shadow = ctx.createLinearGradient(0, innerY, 0, innerY + 18);
      shadow.addColorStop(0, "rgba(0, 0, 0, 0.55)");
      shadow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = shadow;
      ctx.fillRect(innerX, innerY, innerW, 18);

      ctx.restore();
    }

    _drawFlueGrates(ctx, w, h, wt, c, t, animate) {
      const grates = [
        { x: w * 0.22, y: h * 0.24 },
        { x: w * 0.78, y: h * 0.76 }
      ];
      const glow = animate ? 0.55 + 0.2 * Math.sin(t * 2.1) : 0.55;

      for (const g of grates) {
        if (g.x < wt + 40 || g.y < wt + 40) continue;
        ctx.save();
        ctx.translate(g.x, g.y);

        // Ember glow beneath grate
        const rad = ctx.createRadialGradient(0, 0, 2, 0, 0, 32);
        rad.addColorStop(0, `rgba(255, 123, 41, ${glow * 0.45})`);
        rad.addColorStop(1, "rgba(255, 123, 41, 0)");
        ctx.fillStyle = rad;
        ctx.beginPath();
        ctx.arc(0, 0, 32, 0, Math.PI * 2);
        ctx.fill();

        // Refractory grate frame
        ctx.fillStyle = "#1B1512";
        ctx.strokeStyle = c.clayBorder;
        ctx.lineWidth = 2;
        ctx.fillRect(-20, -14, 40, 28);
        ctx.strokeRect(-20, -14, 40, 28);

        // Glowing slots
        ctx.fillStyle = `rgba(255, 123, 41, ${glow})`;
        for (let sx = -14; sx <= 10; sx += 8) {
          ctx.fillRect(sx, -9, 4, 18);
        }
        ctx.restore();
      }
    }

    _drawFirebrickWalls(ctx, w, h, wt, c) {
      const brickW = 44;
      const brickH = 18;

      ctx.save();
      // Wall base mortar
      ctx.fillStyle = "#1A1411";
      ctx.fillRect(0, 0, w, wt);
      ctx.fillRect(0, h - wt, w, wt);
      ctx.fillRect(0, 0, wt, h);
      ctx.fillRect(w - wt, 0, wt, h);

      // Top & Bottom horizontal firebrick courses
      for (let row = 0; row < 2; row++) {
        const offset = row % 2 === 0 ? 0 : brickW * 0.5;
        for (let x = -brickW; x < w + brickW; x += brickW) {
          const isGlazed = Math.abs(Math.floor(x / brickW)) % 6 === 2 && row === 1;
          this._drawBrick(ctx, x + offset, row * (wt / 2) + 1, brickW - 3, wt / 2 - 3, isGlazed, c);
          this._drawBrick(ctx, x + offset, h - wt + row * (wt / 2) + 1, brickW - 3, wt / 2 - 3, isGlazed, c);
        }
      }

      // Left & Right vertical firebrick courses
      for (let col = 0; col < 2; col++) {
        const offset = col % 2 === 0 ? 0 : brickW * 0.5;
        for (let y = wt; y < h - wt; y += brickW) {
          const isGlazed = Math.abs(Math.floor(y / brickW)) % 5 === 2 && col === 1;
          this._drawBrick(ctx, col * (wt / 2) + 1, y + offset * 0.35, wt / 2 - 3, brickW - 3, isGlazed, c);
          this._drawBrick(ctx, w - wt + col * (wt / 2) + 1, y + offset * 0.35, wt / 2 - 3, brickW - 3, isGlazed, c);
        }
      }

      // Inner brass/terracotta trim border
      ctx.strokeStyle = c.terracotta;
      ctx.lineWidth = 2;
      ctx.strokeRect(wt, wt, w - wt * 2, h - wt * 2);

      ctx.strokeStyle = "rgba(244, 185, 66, 0.25)";
      ctx.lineWidth = 1;
      ctx.strokeRect(wt + 3, wt + 3, w - (wt + 3) * 2, h - (wt + 3) * 2);
      ctx.restore();
    }

    _drawBrick(ctx, x, y, bw, bh, isGlazed, c) {
      ctx.fillStyle = isGlazed ? "#2D5249" : "#3A2922";
      ctx.fillRect(x, y, bw, bh);
      ctx.fillStyle = isGlazed ? "rgba(78, 140, 124, 0.38)" : "rgba(200, 90, 50, 0.22)";
      ctx.fillRect(x, y, bw, 3);
      ctx.strokeStyle = "rgba(0, 0, 0, 0.4)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, bw - 1, bh - 1);
    }

    _drawFireboxHearth(ctx, w, h, wt, c, t, animate) {
      const cx = w * 0.5;
      const cy = wt;
      const flicker = animate ? 0.12 * Math.sin(t * 4.2) + 0.06 * Math.cos(t * 7.1) : 0;

      ctx.save();
      // Warm firebox spill onto chamber floor
      const spill = ctx.createRadialGradient(cx, cy + 6, 8, cx, cy + 28, 150);
      spill.addColorStop(0, `rgba(255, 123, 41, ${0.48 + flicker})`);
      spill.addColorStop(0.5, `rgba(200, 90, 50, ${0.18 + flicker * 0.5})`);
      spill.addColorStop(1, "rgba(200, 90, 50, 0)");
      ctx.fillStyle = spill;
      ctx.beginPath();
      ctx.arc(cx, cy + 12, 150, 0, Math.PI);
      ctx.fill();

      // Archway mouth on top wall
      ctx.fillStyle = "#140D0B";
      ctx.strokeStyle = c.moltenGold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx - 56, 6, 112, wt - 4, [18, 18, 4, 4]);
      ctx.fill();
      ctx.stroke();

      // Glowing coals inside firebox
      ctx.fillStyle = `rgba(255, 123, 41, ${0.85 + flicker})`;
      ctx.beginPath();
      ctx.roundRect(cx - 42, wt - 14, 84, 10, 5);
      ctx.fill();

      ctx.fillStyle = c.moltenGold;
      ctx.beginPath();
      ctx.roundRect(cx - 24, wt - 11, 48, 5, 3);
      ctx.fill();
      ctx.restore();
    }

    _drawKilnShelvesAndPottery(ctx, w, h, wt, c) {
      // Top-left refractory shelf with decorative vessels
      this._drawShelf(ctx, wt + 18, wt + 18, 156, 56, c);
      this._drawDecorativePot(ctx, wt + 46, wt + 44, 13, c.celadonGlaze, c.bisqueCream);
      this._drawDecorativePot(ctx, wt + 84, wt + 46, 10, c.cobaltOxide, c.rawKaolin);
      this._drawPyrometricCones(ctx, wt + 128, wt + 54, c);

      // Bottom-right refractory shelf with stacked bisque ware
      this._drawShelf(ctx, w - wt - 174, h - wt - 74, 156, 56, c);
      this._drawDecorativePot(ctx, w - wt - 142, h - wt - 46, 14, c.terracotta, c.bisqueCream);
      this._drawDecorativePot(ctx, w - wt - 102, h - wt - 44, 11, c.bisqueCream, c.terracotta);
      this._drawDecorativePot(ctx, w - wt - 62, h - wt - 47, 12, c.celadonGlaze, c.moltenGold);
    }

    _drawShelf(ctx, x, y, sw, sh, c) {
      ctx.save();
      // Shelf shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
      ctx.fillRect(x + 4, y + 6, sw, sh);

      // Silicon-carbide kiln batt
      ctx.fillStyle = "#322823";
      ctx.strokeStyle = c.clayBorder;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, sw, sh, 6);
      ctx.fill();
      ctx.stroke();

      // Kiln stilts (corner posts)
      ctx.fillStyle = c.ashMuted;
      ctx.fillRect(x + 6, y + 6, 6, 6);
      ctx.fillRect(x + sw - 12, y + 6, 6, 6);
      ctx.fillRect(x + 6, y + sh - 12, 6, 6);
      ctx.fillRect(x + sw - 12, y + sh - 12, 6, 6);
      ctx.restore();
    }

    _drawDecorativePot(ctx, x, y, r, bodyColor, rimColor) {
      ctx.save();
      ctx.translate(x, y);

      // Soft shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.ellipse(2, 4, r + 2, r * 0.75, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ceramic vessel top-down/3/4 silhouette
      ctx.fillStyle = bodyColor;
      ctx.strokeStyle = rimColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner mouth opening
      ctx.fillStyle = "#161210";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawPyrometricCones(ctx, x, y, c) {
      ctx.save();
      ctx.translate(x, y);
      // Clay cone plaque
      ctx.fillStyle = c.rawKaolin;
      ctx.fillRect(-16, -4, 34, 8);

      // 3 witness cones at slight firing bends
      const cones = [
        { dx: -10, tilt: 0.1, color: c.terracotta },
        { dx: 0, tilt: 0.28, color: c.kilnEmber },
        { dx: 10, tilt: 0.48, color: c.moltenGold }
      ];
      for (const cone of cones) {
        ctx.save();
        ctx.translate(cone.dx, 0);
        ctx.rotate(cone.tilt);
        ctx.fillStyle = cone.color;
        ctx.beginPath();
        ctx.moveTo(-3, 0);
        ctx.lineTo(0, -16);
        ctx.lineTo(3, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    _drawCornerPilasters(ctx, w, h, wt, c) {
      const corners = [
        [0, 0],
        [w - wt, 0],
        [0, h - wt],
        [w - wt, h - wt]
      ];
      ctx.save();
      for (const [cx, cy] of corners) {
        ctx.fillStyle = "#2B211C";
        ctx.strokeStyle = c.moltenGold;
        ctx.lineWidth = 1.5;
        ctx.fillRect(cx + 2, cy + 2, wt - 4, wt - 4);
        ctx.strokeRect(cx + 5, cy + 5, wt - 10, wt - 10);

        // Brass rivet
        ctx.fillStyle = c.moltenGold;
        ctx.beginPath();
        ctx.arc(cx + wt * 0.5, cy + wt * 0.5, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawAmbientEmbers(ctx, w, h, wt, c, t) {
      ctx.save();
      for (const e of this.embers) {
        const progress = (t * e.speed + e.seed) % 1;
        const x = wt + 24 + e.xRatio * (w - wt * 2 - 48) + Math.sin(t * 1.5 + e.seed) * 14;
        const y = h - wt - progress * (h - wt * 2);
        const alpha = Math.sin(progress * Math.PI) * 0.55;
        ctx.fillStyle = `rgba(255, 145, 66, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, e.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  ns.KilnEnvironmentRenderer = KilnEnvironmentRenderer;
})(window);
