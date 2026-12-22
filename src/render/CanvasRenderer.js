(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Renders the Phase 1 Pottery-Kiln chamber, geodetic grid, and theodolite preview.
   */
  class CanvasRenderer {
    constructor(canvas, theme) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.theme = theme;
      this.environment = new ns.KilnEnvironmentRenderer(theme);
      this.width = canvas.width;
      this.height = canvas.height;
      this.resize();
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = global.devicePixelRatio || 1;
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.round(rect.width * dpr);
      this.canvas.height = Math.round(rect.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    getChamberBounds() {
      const wt = this.environment.wallThickness;
      return {
        minX: wt,
        minY: wt,
        maxX: this.width - wt,
        maxY: this.height - wt
      };
    }

    render(snapshot) {
      const { ctx, width, height, theme } = this;
      const c = theme.colors;

      ctx.clearRect(0, 0, width, height);

      this.environment.render(ctx, width, height, snapshot);
      this._drawSurveyGrid(ctx, width, height, c, snapshot.settings);
      if (snapshot.thermalCracks) {
        for (const crack of snapshot.thermalCracks) {
          crack.render(ctx, theme, snapshot.elapsedSeconds || 0);
        }
      }
      if (snapshot.obstacles) {
        for (const obs of snapshot.obstacles) {
          obs.render(ctx, theme);
        }
      }
      if (snapshot.bridges) {
        for (const bridge of snapshot.bridges) {
          bridge.render(ctx, theme, snapshot.elapsedSeconds || 0);
        }
      }
      this._drawKilnFrame(ctx, width, height, c, snapshot.level, snapshot.settings);
      if (snapshot.theodolites && snapshot.theodolites.length > 0) {
        for (const theo of snapshot.theodolites) {
          theo.render(ctx, theme, snapshot);
        }
      } else if (snapshot.theodolite) {
        snapshot.theodolite.render(ctx, theme, snapshot);
      }
      if (snapshot.laserSystem && snapshot.beams) {
        snapshot.laserSystem.renderBeams(ctx, snapshot.beams, theme, snapshot.elapsedSeconds || 0);
      }
      if (snapshot.targets && snapshot.targets.length > 0) {
        for (const target of snapshot.targets) {
          target.render(ctx, theme, snapshot);
        }
      } else {
        this._drawVesselPreview(ctx, width * 0.72, height * 0.44, c, "BISQUE VESSEL");
      }
      if (snapshot.player) {
        snapshot.player.render(ctx, theme);
      }
      if (snapshot.fogSystem) {
        snapshot.fogSystem.render(ctx);
      }
    }

    _drawSurveyGrid(ctx, w, h, c, settings) {
      const wt = this.environment.wallThickness;
      const step = 48;
      const highContrast = Boolean(settings && settings.highContrastGrid);
      const minorColor = highContrast ? "rgba(239, 227, 208, 0.22)" : c.gridLine;
      const majorColor = highContrast ? "rgba(244, 185, 66, 0.38)" : c.gridMajor;

      ctx.save();
      ctx.beginPath();
      ctx.rect(wt, wt, w - wt * 2, h - wt * 2);
      ctx.clip();
      ctx.lineWidth = 1;

      for (let x = wt + step; x < w - wt; x += step) {
        ctx.strokeStyle = ((x - wt) / step) % 4 === 0 ? majorColor : minorColor;
        ctx.beginPath();
        ctx.moveTo(x, wt);
        ctx.lineTo(x, h - wt);
        ctx.stroke();
      }

      for (let y = wt + step; y < h - wt; y += step) {
        ctx.strokeStyle = ((y - wt) / step) % 4 === 0 ? majorColor : minorColor;
        ctx.beginPath();
        ctx.moveTo(wt, y);
        ctx.lineTo(w - wt, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawKilnFrame(ctx, w, h, c, level, settings) {
      const pad = this.environment.wallThickness + 10;
      ctx.save();
      // Chamber header stamp
      const useF = settings && settings.tempUnit === "F";
      const displayTemp = useF
        ? `${Math.round(level.targetTemp * 9 / 5 + 32)}°F`
        : `${level.targetTemp}°C`;
      ctx.fillStyle = c.rawKaolin;
      ctx.font = `12px ${this.theme.fonts.mono}`;
      ctx.fillText(`CHAMBER 0${level.id} // ${level.name.toUpperCase()} // TARGET ${displayTemp}`, pad + 180, pad + 14);
      ctx.restore();
    }

    _drawTheodoliteReticle(ctx, cx, cy, azimuthDeg, c) {
      ctx.save();
      ctx.translate(cx, cy);

      // Outer vernier ring
      ctx.strokeStyle = c.moltenGold;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, Math.PI * 2);
      ctx.stroke();

      // Degree ticks
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI) / 12;
        const inner = i % 3 === 0 ? 42 : 47;
        ctx.strokeStyle = i % 3 === 0 ? c.bisqueCream : c.ashMuted;
        ctx.lineWidth = i % 3 === 0 ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * 52, Math.sin(a) * 52);
        ctx.stroke();
      }

      // Rotating brass body
      ctx.rotate((azimuthDeg * Math.PI) / 180);
      ctx.fillStyle = c.terracotta;
      ctx.strokeStyle = c.bisqueCream;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Optical barrel
      ctx.fillStyle = c.moltenGold;
      ctx.fillRect(10, -4, 24, 8);
      ctx.restore();

      ctx.save();
      ctx.fillStyle = c.rawKaolin;
      ctx.font = `11px ${this.theme.fonts.mono}`;
      ctx.fillText(`THEODOLITE-A (${azimuthDeg.toFixed(1)}°)`, cx - 58, cy + 74);
      ctx.restore();
    }

    _drawSightingBeam(ctx, cx, cy, azimuthDeg, c) {
      const rad = (azimuthDeg * Math.PI) / 180;
      const len = 360;
      const ex = cx + Math.cos(rad) * len;
      const ey = cy + Math.sin(rad) * len;

      ctx.save();
      const grad = ctx.createLinearGradient(cx, cy, ex, ey);
      grad.addColorStop(0, "rgba(255, 123, 41, 0.85)");
      grad.addColorStop(0.6, "rgba(244, 185, 66, 0.45)");
      grad.addColorStop(1, "rgba(78, 140, 124, 0.0)");

      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * 34, cy + Math.sin(rad) * 34);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.restore();
    }

    _drawVesselPreview(ctx, vx, vy, c, label) {
      ctx.save();
      ctx.translate(vx, vy);

      // Celadon plinth
      ctx.strokeStyle = c.celadonGlaze;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();

      // Amphora silhouette
      ctx.fillStyle = c.bisqueCream;
      ctx.strokeStyle = c.terracotta;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, -22);
      ctx.lineTo(10, -22);
      ctx.bezierCurveTo(22, -6, 20, 14, 9, 22);
      ctx.lineTo(-9, 22);
      ctx.bezierCurveTo(-20, 14, -22, -6, -10, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = c.celadonGlaze;
      ctx.font = `11px ${this.theme.fonts.mono}`;
      ctx.fillText(label, -44, 56);
      ctx.restore();
    }
  }

  ns.CanvasRenderer = CanvasRenderer;
})(window);
