(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  /**
   * Master Kiln-Surveyor player character with smooth acceleration,
   * friction, facing angle, and chamber-wall collision clamping.
   */
  class Player {
    constructor(options) {
      const opts = options || {};
      this.x = typeof opts.x === "number" ? opts.x : 220;
      this.y = typeof opts.y === "number" ? opts.y : 340;
      this.vx = 0;
      this.vy = 0;
      this.radius = typeof opts.radius === "number" ? opts.radius : 18;
      this.maxSpeed = typeof opts.maxSpeed === "number" ? opts.maxSpeed : 250;
      this.accel = typeof opts.accel === "number" ? opts.accel : 1650;
      this.friction = typeof opts.friction === "number" ? opts.friction : 12;
      this.facingRad = 0;
      this.walkCycle = 0;
      this.isMoving = false;
    }

    /**
     * Advances player physics by dt seconds given normalized input { x, y },
     * interior chamber bounds, obstacles, and active bridges.
     */
    update(dt, moveVec, bounds, obstacles, bridges) {
      const ix = moveVec && typeof moveVec.x === "number" ? moveVec.x : 0;
      const iy = moveVec && typeof moveVec.y === "number" ? moveVec.y : 0;
      const hasInput = ix !== 0 || iy !== 0;

      if (hasInput) {
        this.vx += ix * this.accel * dt;
        this.vy += iy * this.accel * dt;

        const speed = Math.hypot(this.vx, this.vy);
        if (speed > this.maxSpeed) {
          const scale = this.maxSpeed / speed;
          this.vx *= scale;
          this.vy *= scale;
        }
        this.facingRad = Math.atan2(iy, ix);
      } else {
        const damp = Math.exp(-this.friction * dt);
        this.vx *= damp;
        this.vy *= damp;
        if (Math.hypot(this.vx, this.vy) < 2) {
          this.vx = 0;
          this.vy = 0;
        }
      }

      const prevX = this.x;
      this.x += this.vx * dt;
      if (this._collidesWithObstacles(this.x, this.y, obstacles, bridges)) {
        this.x = prevX;
        this.vx = 0;
      }

      const prevY = this.y;
      this.y += this.vy * dt;
      if (this._collidesWithObstacles(this.x, this.y, obstacles, bridges)) {
        this.y = prevY;
        this.vy = 0;
      }

      if (bounds) {
        const minX = bounds.minX + this.radius;
        const maxX = bounds.maxX - this.radius;
        const minY = bounds.minY + this.radius;
        const maxY = bounds.maxY - this.radius;

        if (this.x < minX) {
          this.x = minX;
          if (this.vx < 0) this.vx = 0;
        } else if (this.x > maxX) {
          this.x = maxX;
          if (this.vx > 0) this.vx = 0;
        }

        if (this.y < minY) {
          this.y = minY;
          if (this.vy < 0) this.vy = 0;
        } else if (this.y > maxY) {
          this.y = maxY;
          if (this.vy > 0) this.vy = 0;
        }
      }

      const currentSpeed = Math.hypot(this.vx, this.vy);
      this.isMoving = currentSpeed > 8;
      if (this.isMoving) {
        this.walkCycle += (currentSpeed / this.maxSpeed) * dt * 11;
      }
    }

    _collidesWithObstacles(px, py, obstacles, bridges) {
      if (!obstacles || obstacles.length === 0) return false;
      const onBridge =
        bridges && bridges.some((b) => b.isWalkableAt(px, py));

      for (const obs of obstacles) {
        if (!obs.blocksPlayer) continue;
        if (obs.kind === "chasm" && onBridge) continue;

        const r = obs.kind === "chasm" ? 4 : this.radius;
        const closestX = Math.max(obs.x, Math.min(px, obs.x + obs.w));
        const closestY = Math.max(obs.y, Math.min(py, obs.y + obs.h));
        const dx = px - closestX;
        const dy = py - closestY;
        if (dx * dx + dy * dy < r * r) {
          return true;
        }
      }
      return false;
    }

    /**
     * Renders the Master Kiln-Surveyor on the 2D canvas.
     */
    render(ctx, theme) {
      const c = theme.colors;
      const bob = this.isMoving ? Math.sin(this.walkCycle * 2) * 1.8 : 0;

      ctx.save();
      ctx.translate(this.x, this.y);

      // Ground shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath();
      ctx.ellipse(0, 12, 16, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle surveyor selection ring
      ctx.strokeStyle = "rgba(244, 185, 66, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 4, 0, Math.PI * 2);
      ctx.stroke();

      // Rotate character body toward facing direction
      ctx.rotate(this.facingRad);
      ctx.translate(0, bob * 0.4);

      // Shoulders / Bisque Tunic & Terracotta Apron
      ctx.fillStyle = c.bisqueCream;
      ctx.strokeStyle = c.kilnCharcoal;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(-1, 0, 11, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Leather/Terracotta apron front
      ctx.fillStyle = c.terracotta;
      ctx.beginPath();
      ctx.ellipse(3, 0, 8, 11, 0, -Math.PI * 0.55, Math.PI * 0.55);
      ctx.fill();

      // Handheld brass surveyor lantern / mini-sight
      ctx.fillStyle = c.moltenGold;
      ctx.strokeStyle = c.kilnCharcoal;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(14, 7, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Warm lantern glow
      const glow = ctx.createRadialGradient(14, 7, 1, 14, 7, 16);
      glow.addColorStop(0, "rgba(255, 180, 70, 0.55)");
      glow.addColorStop(1, "rgba(255, 123, 41, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(14, 7, 16, 0, Math.PI * 2);
      ctx.fill();

      // Head & Celadon Surveyor Cap
      ctx.fillStyle = c.celadonGlaze;
      ctx.strokeStyle = c.bisqueCream;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Brass goggle visor facing forward (+X)
      ctx.fillStyle = c.moltenGold;
      ctx.fillRect(5, -5, 4, 10);

      ctx.restore();
    }
  }

  ns.Player = Player;
})(window);
