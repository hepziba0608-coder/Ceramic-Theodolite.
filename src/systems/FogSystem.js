(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Moving kiln-ash fog system that drifts across the chamber and
   * gradually hides target indicators when banks pass over them.
   */
  class FogSystem {
    constructor(clouds) {
      this.clouds = (clouds || []).map((c) => ({
        x: c.x,
        y: c.y,
        radius: c.radius || 110,
        vx: c.vx || 24,
        vy: c.vy || 14,
        density: c.density || 0.85
      }));
    }

    setClouds(clouds) {
      this.clouds = (clouds || []).map((c) => ({
        x: c.x,
        y: c.y,
        radius: c.radius || 110,
        vx: c.vx || 24,
        vy: c.vy || 14,
        density: c.density || 0.85
      }));
    }

    update(dt, bounds, targets) {
      if (this.clouds.length === 0) {
        if (targets) {
          for (const tgt of targets) {
            tgt.fogCover = Math.max(0, tgt.fogCover - dt * 1.2);
          }
        }
        return;
      }

      for (const cloud of this.clouds) {
        cloud.x += cloud.vx * dt;
        cloud.y += cloud.vy * dt;

        if (bounds) {
          if (cloud.x - cloud.radius * 0.4 < bounds.minX) {
            cloud.x = bounds.minX + cloud.radius * 0.4;
            cloud.vx = Math.abs(cloud.vx);
          } else if (cloud.x + cloud.radius * 0.4 > bounds.maxX) {
            cloud.x = bounds.maxX - cloud.radius * 0.4;
            cloud.vx = -Math.abs(cloud.vx);
          }

          if (cloud.y - cloud.radius * 0.4 < bounds.minY) {
            cloud.y = bounds.minY + cloud.radius * 0.4;
            cloud.vy = Math.abs(cloud.vy);
          } else if (cloud.y + cloud.radius * 0.4 > bounds.maxY) {
            cloud.y = bounds.maxY - cloud.radius * 0.4;
            cloud.vy = -Math.abs(cloud.vy);
          }
        }
      }

      if (targets) {
        for (const tgt of targets) {
          let maxCover = 0;
          for (const cloud of this.clouds) {
            const dist = Math.hypot(tgt.x - cloud.x, tgt.y - cloud.y);
            if (dist < cloud.radius) {
              const factor = (1 - dist / cloud.radius) * cloud.density;
              if (factor > maxCover) maxCover = factor;
            }
          }
          // Smoothly fade fog cover in/out
          const rate = maxCover > tgt.fogCover ? 1.4 : 0.9;
          tgt.fogCover += (maxCover - tgt.fogCover) * Math.min(1, dt * rate * 2.5);
        }
      }
    }

    render(ctx) {
      if (this.clouds.length === 0) return;
      ctx.save();
      for (const cloud of this.clouds) {
        const grad = ctx.createRadialGradient(
          cloud.x,
          cloud.y,
          cloud.radius * 0.12,
          cloud.x,
          cloud.y,
          cloud.radius
        );
        grad.addColorStop(0, `rgba(175, 160, 145, ${(0.52 * cloud.density).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(110, 96, 86, ${(0.32 * cloud.density).toFixed(3)})`);
        grad.addColorStop(1, "rgba(40, 32, 28, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cloud.x, cloud.y, cloud.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  ns.FogSystem = FogSystem;
})(window);
