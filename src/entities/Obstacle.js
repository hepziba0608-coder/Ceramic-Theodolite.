(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Environmental obstacles: Firebrick Pillars (block player + laser)
   * and Sunken Kiln Chasms (block player unless spanned by an active LaserBridge).
   */
  class Obstacle {
    constructor(options) {
      const opts = options || {};
      this.id = opts.id || "OBS-01";
      this.kind = opts.kind || "pillar"; // "pillar" | "chasm"
      this.x = opts.x || 460;
      this.y = opts.y || 220;
      this.w = opts.w || 56;
      this.h = opts.h || 120;
      this.blocksPlayer = opts.blocksPlayer !== undefined ? opts.blocksPlayer : true;
      this.blocksLaser = opts.blocksLaser !== undefined ? opts.blocksLaser : this.kind === "pillar";
    }

    render(ctx, theme) {
      const c = theme.colors;
      ctx.save();

      if (this.kind === "chasm") {
        // Deep recessed kiln trench
        const grad = ctx.createLinearGradient(this.x, this.y, this.x + this.w, this.y);
        grad.addColorStop(0, "#0E0A08");
        grad.addColorStop(0.5, "#070504");
        grad.addColorStop(1, "#0E0A08");
        ctx.fillStyle = grad;
        ctx.fillRect(this.x, this.y, this.w, this.h);

        // Chasm rim highlight
        ctx.strokeStyle = c.clayBorder;
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.w, this.h);

        // Subtle heat glow from deep below
        ctx.strokeStyle = "rgba(200, 90, 50, 0.25)";
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x + 4, this.y + 4, this.w - 8, this.h - 8);
      } else {
        // Firebrick Baffle Pillar
        ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
        ctx.fillRect(this.x + 6, this.y + 8, this.w, this.h);

        ctx.fillStyle = "#3A2820";
        ctx.strokeStyle = c.terracotta;
        ctx.lineWidth = 2;
        ctx.fillRect(this.x, this.y, this.w, this.h);
        ctx.strokeRect(this.x, this.y, this.w, this.h);

        // Brick courses inside pillar
        ctx.strokeStyle = "rgba(0, 0, 0, 0.38)";
        ctx.lineWidth = 1;
        for (let py = this.y + 18; py < this.y + this.h - 4; py += 18) {
          ctx.beginPath();
          ctx.moveTo(this.x + 2, py);
          ctx.lineTo(this.x + this.w - 2, py);
          ctx.stroke();
        }

        // Top bevel highlight
        ctx.fillStyle = "rgba(244, 185, 66, 0.16)";
        ctx.fillRect(this.x + 2, this.y + 2, this.w - 4, 6);
      }

      ctx.restore();
    }
  }

  ns.Obstacle = Obstacle;
})(window);
