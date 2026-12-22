(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Laser-powered ceramic-brass bridge that extends across chasms
   * when its linked target/receiver is aligned.
   */
  class LaserBridge {
    constructor(options) {
      const opts = options || {};
      this.id = opts.id || "BRG-01";
      this.x = opts.x || 500;
      this.y = opts.y || 280;
      this.w = opts.w || 120;
      this.h = opts.h || 64;
      this.requiredTargetId = opts.requiredTargetId || null;
      this.extension = opts.startsActive ? 1 : 0; // 0..1
      this.isActive = Boolean(opts.startsActive);
      this.animSpeed = 1.8;
    }

    update(dt, targets) {
      if (this.requiredTargetId && targets) {
        const linked = targets.find((t) => t.id === this.requiredTargetId);
        this.isActive = Boolean(linked && linked.aligned);
      }

      if (this.isActive) {
        this.extension = Math.min(1, this.extension + dt * this.animSpeed);
      } else {
        this.extension = Math.max(0, this.extension - dt * this.animSpeed);
      }
    }

    isWalkableAt(px, py) {
      if (this.extension < 0.85) return false;
      return (
        px >= this.x - 4 &&
        px <= this.x + this.w + 4 &&
        py >= this.y - 4 &&
        py <= this.y + this.h + 4
      );
    }

    render(ctx, theme, elapsed) {
      const c = theme.colors;
      ctx.save();

      // Anchor pylons on both sides of the span
      ctx.fillStyle = "#3A2C24";
      ctx.strokeStyle = this.isActive ? c.moltenGold : c.clayBorder;
      ctx.lineWidth = 2;
      ctx.fillRect(this.x - 6, this.y - 4, 10, this.h + 8);
      ctx.strokeRect(this.x - 6, this.y - 4, 10, this.h + 8);
      ctx.fillRect(this.x + this.w - 4, this.y - 4, 10, this.h + 8);
      ctx.strokeRect(this.x + this.w - 4, this.y - 4, 10, this.h + 8);

      // Inactive guide rails
      ctx.strokeStyle = "rgba(200, 90, 50, 0.28)";
      ctx.setLineDash([6, 6]);
      ctx.strokeRect(this.x, this.y + 4, this.w, this.h - 8);
      ctx.setLineDash([]);

      // Extending illuminated bridge deck
      if (this.extension > 0.01) {
        const spanW = this.w * this.extension;
        const deckGrad = ctx.createLinearGradient(this.x, this.y, this.x + spanW, this.y);
        deckGrad.addColorStop(0, "rgba(78, 140, 124, 0.78)");
        deckGrad.addColorStop(0.5, "rgba(244, 185, 66, 0.45)");
        deckGrad.addColorStop(1, "rgba(255, 123, 41, 0.85)");

        ctx.fillStyle = deckGrad;
        ctx.fillRect(this.x, this.y + 4, spanW, this.h - 8);

        // Energy plank slats
        ctx.strokeStyle = "rgba(239, 227, 208, 0.55)";
        ctx.lineWidth = 1.5;
        const slatStep = 16;
        for (let sx = this.x + 8; sx < this.x + spanW - 4; sx += slatStep) {
          ctx.beginPath();
          ctx.moveTo(sx, this.y + 6);
          ctx.lineTo(sx, this.y + this.h - 6);
          ctx.stroke();
        }

        // Top & bottom laser rails
        const pulse = 0.7 + 0.25 * Math.sin((elapsed || 0) * 5);
        ctx.strokeStyle = `rgba(244, 185, 66, ${pulse})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y + 4);
        ctx.lineTo(this.x + spanW, this.y + 4);
        ctx.moveTo(this.x, this.y + this.h - 4);
        ctx.lineTo(this.x + spanW, this.y + this.h - 4);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  ns.LaserBridge = LaserBridge;
})(window);
