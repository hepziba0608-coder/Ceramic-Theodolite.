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

    render(snapshot) {
      const { ctx, width, height, theme } = this;
      const c = theme.colors;

      ctx.clearRect(0, 0, width, height);

      this._drawKilnBackdrop(ctx, width, height, c, snapshot.elapsedSeconds, snapshot.settings);
      this._drawSurveyGrid(ctx, width, height, c, snapshot.settings);
      this._drawKilnFrame(ctx, width, height, c, snapshot.level, snapshot.settings);
      this._drawTheodoliteReticle(ctx, width * 0.34, height * 0.52, snapshot.azimuthDeg, c);
      this._drawVesselPreview(ctx, width * 0.72, height * 0.42, c, "BISQUE VESSEL");
      this._drawSightingBeam(ctx, width * 0.34, height * 0.52, snapshot.azimuthDeg, c);
    }

    _drawKilnBackdrop(ctx, w, h, c, t, settings) {
      const pulse = settings && !settings.emberAnimation ? 0 : 0.06 * Math.sin(t * 1.4);
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      grad.addColorStop(0, `rgba(200, 90, 50, ${0.22 + pulse})`);
      grad.addColorStop(0.55, c.sootSlate);
      grad.addColorStop(1, c.kilnCharcoal);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    _drawSurveyGrid(ctx, w, h, c, settings) {
      const step = 48;
      const highContrast = Boolean(settings && settings.highContrastGrid);
      const minorColor = highContrast ? "rgba(239, 227, 208, 0.22)" : c.gridLine;
      const majorColor = highContrast ? "rgba(244, 185, 66, 0.38)" : c.gridMajor;

      ctx.save();
      ctx.lineWidth = 1;

      for (let x = step; x < w; x += step) {
        ctx.strokeStyle = (x / step) % 4 === 0 ? majorColor : minorColor;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      for (let y = step; y < h; y += step) {
        ctx.strokeStyle = (y / step) % 4 === 0 ? majorColor : minorColor;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawKilnFrame(ctx, w, h, c, level, settings) {
      const pad = 28;
      ctx.save();
      ctx.strokeStyle = c.clayBorder;
      ctx.lineWidth = 2;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

      // Corner firebrick ticks
      ctx.fillStyle = c.terracotta;
      const tick = 10;
      ctx.fillRect(pad - 2, pad - 2, tick, 3);
      ctx.fillRect(pad - 2, pad - 2, 3, tick);
      ctx.fillRect(w - pad - tick + 2, pad - 2, tick, 3);
      ctx.fillRect(w - pad - 1, pad - 2, 3, tick);
      ctx.fillRect(pad - 2, h - pad - 1, tick, 3);
      ctx.fillRect(pad - 2, h - pad - tick + 2, 3, tick);
      ctx.fillRect(w - pad - tick + 2, h - pad - 1, tick, 3);
      ctx.fillRect(w - pad - 1, h - pad - tick + 2, 3, tick);

      // Chamber header stamp
      const useF = settings && settings.tempUnit === "F";
      const displayTemp = useF
        ? `${Math.round(level.targetTemp * 9 / 5 + 32)}°F`
        : `${level.targetTemp}°C`;
      ctx.fillStyle = c.ashMuted;
      ctx.font = `12px ${this.theme.fonts.mono}`;
      ctx.fillText(`CHAMBER 0${level.id} // ${level.name.toUpperCase()} // TARGET ${displayTemp}`, pad + 14, pad + 22);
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
