(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  function distToSegmentSq(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return (px - x1) * (px - x1) + (py - y1) * (py - y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    const cx = x1 + t * dx;
    const cy = y1 + t * dy;
    return (px - cx) * (px - cx) + (py - cy) * (py - cy);
  }

  /**
   * Glowing molten thermal crack in the kiln floor.
   * Stepping across a thermal crack triggers a heat hazard.
   */
  class ThermalCrack {
    constructor(options) {
      const opts = options || {};
      this.id = opts.id || "CRK-01";
      this.points = opts.points || [
        { x: 420, y: 180 },
        { x: 455, y: 240 },
        { x: 430, y: 310 }
      ];
      this.hazardRadius = typeof opts.hazardRadius === "number" ? opts.hazardRadius : 16;
    }

    hitsPoint(px, py) {
      const rSq = this.hazardRadius * this.hazardRadius;
      for (let i = 0; i < this.points.length - 1; i++) {
        const a = this.points[i];
        const b = this.points[i + 1];
        if (distToSegmentSq(px, py, a.x, a.y, b.x, b.y) <= rSq) {
          return true;
        }
      }
      return false;
    }

    render(ctx, theme, elapsed) {
      if (this.points.length < 2) return;
      const c = theme.colors;
      const pulse = 0.65 + 0.35 * Math.sin((elapsed || 0) * 4.5);

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Scorched outer halo
      ctx.strokeStyle = `rgba(255, 100, 30, ${(0.28 * pulse).toFixed(3)})`;
      ctx.lineWidth = 18;
      this._tracePath(ctx);
      ctx.stroke();

      // Dark charred fissure edge
      ctx.strokeStyle = "#120A07";
      ctx.lineWidth = 9;
      this._tracePath(ctx);
      ctx.stroke();

      // Molten ember core
      ctx.strokeStyle = c.kilnEmber;
      ctx.lineWidth = 4.5;
      this._tracePath(ctx);
      ctx.stroke();

      // White-gold hot center
      ctx.strokeStyle = `rgba(255, 226, 140, ${pulse.toFixed(3)})`;
      ctx.lineWidth = 1.8;
      this._tracePath(ctx);
      ctx.stroke();

      ctx.restore();
    }

    _tracePath(ctx) {
      ctx.beginPath();
      ctx.moveTo(this.points[0].x, this.points[0].y);
      for (let i = 1; i < this.points.length; i++) {
        ctx.lineTo(this.points[i].x, this.points[i].y);
      }
    }
  }

  ns.ThermalCrack = ThermalCrack;
})(window);
