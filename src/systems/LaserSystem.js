(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Raycasts laser beams from Theodolites against walls, obstacles, and Targets,
   * and updates target alignment progress and lock state.
   */
  class LaserSystem {
    constructor(options) {
      const opts = options || {};
      this.lockDuration = typeof opts.lockDuration === "number" ? opts.lockDuration : 0.35;
    }

    /**
     * Intersects ray (ox, oy) + t*(dx, dy) with axis-aligned rect { x, y, w, h }.
     * Returns smallest positive t or Infinity.
     */
    _intersectRayRect(ox, oy, dx, dy, rect) {
      const invX = dx !== 0 ? 1 / dx : 1e12;
      const invY = dy !== 0 ? 1 / dy : 1e12;

      const t1 = (rect.x - ox) * invX;
      const t2 = (rect.x + rect.w - ox) * invX;
      const t3 = (rect.y - oy) * invY;
      const t4 = (rect.y + rect.h - oy) * invY;

      const tmin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
      const tmax = Math.min(Math.max(t1, t2), Math.max(t3, t4));

      if (tmax < 0 || tmin > tmax) return Infinity;
      return tmin > 0 ? tmin : tmax > 0 ? tmax : Infinity;
    }

    /**
     * Intersects ray (ox, oy) + t*(dx, dy) with circle { x, y, radius }.
     */
    _intersectRayCircle(ox, oy, dx, dy, cx, cy, r) {
      const fx = ox - cx;
      const fy = oy - cy;
      const b = 2 * (fx * dx + fy * dy);
      const c = fx * fx + fy * fy - r * r;
      const disc = b * b - 4 * c;
      if (disc < 0) return Infinity;
      const sqrtDisc = Math.sqrt(disc);
      const t1 = (-b - sqrtDisc) * 0.5;
      if (t1 > 0.001) return t1;
      const t2 = (-b + sqrtDisc) * 0.5;
      if (t2 > 0.001) return t2;
      return Infinity;
    }

    /**
     * Traces all theodolite beams and updates target alignment states.
     * Returns array of beam descriptors { x1, y1, x2, y2, hitTarget, hitPoint }.
     */
    update(dt, theodolites, targets, obstacles, bounds) {
      const beams = [];
      const hitTargetSet = new Set();

      for (const theo of theodolites) {
        const rad = (theo.azimuthDeg * Math.PI) / 180;
        const dx = Math.cos(rad);
        const dy = Math.sin(rad);
        const startOffset = 44;
        const ox = theo.x + dx * startOffset;
        const oy = theo.y + dy * startOffset;

        let bestT = 1400;
        let hitTarget = null;

        // Chamber boundary wall intersection
        if (bounds) {
          const wallRect = {
            x: bounds.minX,
            y: bounds.minY,
            w: bounds.maxX - bounds.minX,
            h: bounds.maxY - bounds.minY
          };
          // Distance to exit the chamber rect
          const invX = dx !== 0 ? 1 / dx : 1e12;
          const invY = dy !== 0 ? 1 / dy : 1e12;
          const tx = dx > 0 ? (wallRect.x + wallRect.w - ox) * invX : (wallRect.x - ox) * invX;
          const ty = dy > 0 ? (wallRect.y + wallRect.h - oy) * invY : (wallRect.y - oy) * invY;
          const wallT = Math.min(Math.max(tx, 0), Math.max(ty, 0));
          if (wallT > 0 && wallT < bestT) {
            bestT = wallT;
          }
        }

        // Solid obstacles block the laser beam
        if (obstacles) {
          for (const obs of obstacles) {
            if (!obs.blocksLaser) continue;
            const tObs = this._intersectRayRect(ox, oy, dx, dy, obs);
            if (tObs < bestT) {
              bestT = tObs;
            }
          }
        }

        // Target intersection
        if (targets) {
          for (const tgt of targets) {
            const tTgt = this._intersectRayCircle(ox, oy, dx, dy, tgt.x, tgt.y, tgt.radius);
            if (tTgt < bestT) {
              bestT = tTgt;
              hitTarget = tgt;
            }
          }
        }

        if (hitTarget) {
          hitTargetSet.add(hitTarget);
          hitTarget.identified = true;
        }

        beams.push({
          x1: ox,
          y1: oy,
          x2: ox + dx * bestT,
          y2: oy + dy * bestT,
          hitTarget
        });
      }

      if (targets) {
        for (const tgt of targets) {
          if (hitTargetSet.has(tgt)) {
            tgt.alignmentProgress = Math.min(1, tgt.alignmentProgress + dt / this.lockDuration);
            if (tgt.alignmentProgress >= 1) {
              tgt.aligned = true;
            }
          } else if (!tgt.aligned) {
            tgt.alignmentProgress = Math.max(0, tgt.alignmentProgress - dt * 1.5);
          }
        }
      }

      return beams;
    }

    renderBeams(ctx, beams, theme, elapsed) {
      const c = theme.colors;
      for (const b of beams) {
        ctx.save();
        // Outer thermal glow
        ctx.strokeStyle = b.hitTarget
          ? "rgba(244, 185, 66, 0.48)"
          : "rgba(255, 123, 41, 0.34)";
        ctx.lineWidth = b.hitTarget ? 9 : 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        // Core collimated laser
        ctx.strokeStyle = b.hitTarget ? c.moltenGold : "#FFE096";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        // Animated energy pulses along beam
        ctx.strokeStyle = c.kilnEmber;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([10, 14]);
        ctx.lineDashOffset = -(elapsed * 65);
        ctx.beginPath();
        ctx.moveTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();

        // Impact spark at termination point
        ctx.fillStyle = b.hitTarget ? c.moltenGold : c.kilnEmber;
        ctx.beginPath();
        ctx.arc(b.x2, b.y2, b.hitTarget ? 6 : 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  ns.LaserSystem = LaserSystem;
})(window);
