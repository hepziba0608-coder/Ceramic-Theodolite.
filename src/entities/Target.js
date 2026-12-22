(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Ceramic firing target / vessel plinth with scope identification and laser alignment state.
   */
  class Target {
    constructor(options) {
      const opts = options || {};
      this.id = opts.id || "TGT-01";
      this.label = opts.label || "Bisque Amphora";
      this.kind = opts.kind || "amphora"; // amphora | bowl | urn | crucible
      this.x = typeof opts.x === "number" ? opts.x : 780;
      this.y = typeof opts.y === "number" ? opts.y : 300;
      this.radius = typeof opts.radius === "number" ? opts.radius : 24;
      this.identified = false;
      this.aligned = false;
      this.alignmentProgress = 0; // 0..1
      this.fogCover = 0; // 0..1
    }

    resetState() {
      this.identified = false;
      this.aligned = false;
      this.alignmentProgress = 0;
      this.fogCover = 0;
    }

    render(ctx, theme, snapshot) {
      const c = theme.colors;
      const t = (snapshot && snapshot.elapsedSeconds) || 0;
      const visibility = Math.max(0.15, 1 - this.fogCover * 0.85);

      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.globalAlpha = visibility;

      // Plinth ring
      ctx.strokeStyle = this.aligned
        ? c.moltenGold
        : this.identified
        ? c.celadonGlaze
        : c.clayBorder;
      ctx.lineWidth = this.aligned ? 2.8 : 2;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 10, 0, Math.PI * 2);
      ctx.stroke();

      // Alignment progress arc
      if (this.alignmentProgress > 0 && !this.aligned) {
        ctx.strokeStyle = c.kilnEmber;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(
          0,
          0,
          this.radius + 14,
          -Math.PI * 0.5,
          -Math.PI * 0.5 + Math.PI * 2 * this.alignmentProgress
        );
        ctx.stroke();
      }

      // Firing glow when aligned
      if (this.aligned) {
        const pulse = 0.25 + 0.1 * Math.sin(t * 5);
        const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, this.radius + 24);
        grad.addColorStop(0, `rgba(255, 185, 66, ${pulse + 0.3})`);
        grad.addColorStop(1, "rgba(255, 123, 41, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 24, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ceramic vessel silhouette
      ctx.fillStyle = this.aligned ? c.moltenGold : c.bisqueCream;
      ctx.strokeStyle = this.aligned ? c.kilnEmber : c.terracotta;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-9, -18);
      ctx.lineTo(9, -18);
      ctx.bezierCurveTo(20, -4, 18, 12, 8, 18);
      ctx.lineTo(-8, 18);
      ctx.bezierCurveTo(-18, 12, -20, -4, -9, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Target identification brackets when spotted in scope
      if (this.identified) {
        const b = this.radius + 14;
        ctx.strokeStyle = this.aligned ? c.moltenGold : "#9EE6CF";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-b, -b + 8); ctx.lineTo(-b, -b); ctx.lineTo(-b + 8, -b);
        ctx.moveTo(b - 8, -b); ctx.lineTo(b, -b); ctx.lineTo(b, -b + 8);
        ctx.moveTo(-b, b - 8); ctx.lineTo(-b, b); ctx.lineTo(-b + 8, b);
        ctx.moveTo(b - 8, b); ctx.lineTo(b, b); ctx.lineTo(b, b - 8);
        ctx.stroke();
      }

      // Identification label (hidden if heavily obscured by fog and not yet aligned)
      ctx.globalAlpha = this.aligned ? 1 : Math.max(0, 1 - this.fogCover * 1.15);
      ctx.font = `11px ${theme.fonts.mono}`;
      ctx.textAlign = "center";
      ctx.fillStyle = this.aligned ? c.moltenGold : this.identified ? "#9EE6CF" : c.ashMuted;
      const tag = this.aligned
        ? `${this.id} [LOCKED]`
        : this.identified
        ? `${this.id} // ${this.label.toUpperCase()}`
        : `${this.id} // UNIDENTIFIED`;
      ctx.fillText(tag, 0, this.radius + 28);

      ctx.restore();
    }
  }

  ns.Target = Target;
})(window);
