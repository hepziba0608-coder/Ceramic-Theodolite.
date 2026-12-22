(function (global) {
  "use strict";

  const ns = (global.CeramicTheodolite = global.CeramicTheodolite || {});

  function normalizeAngle(deg) {
    let a = deg % 360;
    if (a < 0) a += 360;
    return a;
  }

  /**
   * Realistic 2D Ceramic & Brass Theodolite instrument with tripod,
   * tribrach leveling plate, graduated vernier ring, spirit level,
   * optical telescope barrel, and collimated sighting beam.
   */
  class Theodolite {
    constructor(options) {
      const opts = options || {};
      this.id = opts.id || "THEODOLITE-A";
      this.x = typeof opts.x === "number" ? opts.x : 380;
      this.y = typeof opts.y === "number" ? opts.y : 350;
      this.azimuthDeg = normalizeAngle(typeof opts.azimuthDeg === "number" ? opts.azimuthDeg : 345);
      this.targetAzimuthDeg = this.azimuthDeg;
      this.outerRadius = 56;
      this.interactRadius = 110;
      this.fovDeg = typeof opts.fovDeg === "number" ? opts.fovDeg : 28;
      this.scopeRange = typeof opts.scopeRange === "number" ? opts.scopeRange : 520;
      this.isSelected = Boolean(opts.isSelected);
      this.requiresProximity = Boolean(opts.requiresProximity);
      this.isHovered = false;
      this.isDragging = false;
      this.isPlayerNear = false;
    }

    getViewingCone() {
      const centerRad = (this.azimuthDeg * Math.PI) / 180;
      const halfFovRad = ((this.fovDeg * 0.5) * Math.PI) / 180;
      return {
        x: this.x,
        y: this.y,
        centerRad,
        halfFovRad,
        range: this.scopeRange
      };
    }

    isPointInScope(px, py) {
      const dx = px - this.x;
      const dy = py - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist > this.scopeRange || dist < 10) return false;
      let diff = Math.atan2(dy, dx) - (this.azimuthDeg * Math.PI) / 180;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      return Math.abs(diff) <= ((this.fovDeg * 0.5) * Math.PI) / 180;
    }

    canOperate() {
      return !this.requiresProximity || this.isPlayerNear;
    }

    setAzimuth(deg) {
      this.azimuthDeg = normalizeAngle(deg);
      this.targetAzimuthDeg = this.azimuthDeg;
    }

    rotateBy(deltaDeg) {
      this.setAzimuth(this.azimuthDeg + deltaDeg);
    }

    aimAt(px, py) {
      const rad = Math.atan2(py - this.y, px - this.x);
      this.setAzimuth((rad * 180) / Math.PI);
    }

    snapToStep(stepDeg) {
      const step = stepDeg || 15;
      this.setAzimuth(Math.round(this.azimuthDeg / step) * step);
    }

    containsPoint(px, py) {
      return Math.hypot(px - this.x, py - this.y) <= this.outerRadius + 10;
    }

    update(dt, player) {
      if (player) {
        const dist = Math.hypot(player.x - this.x, player.y - this.y);
        this.isPlayerNear = dist <= this.interactRadius;
      } else {
        this.isPlayerNear = false;
      }
    }

    render(ctx, theme, snapshot) {
      const c = theme.colors;
      const t = (snapshot && snapshot.elapsedSeconds) || 0;
      const rad = (this.azimuthDeg * Math.PI) / 180;

      this._drawScopeCone(ctx, rad, c);
      this._drawSightingBeam(ctx, rad, c, t);

      ctx.save();
      ctx.translate(this.x, this.y);

      // 1. Tripod legs & cast-iron footpads
      this._drawTripod(ctx, c);

      // 2. Interactive / proximity halo
      if (this.isDragging || this.isHovered || this.isPlayerNear) {
        ctx.save();
        ctx.strokeStyle = this.isDragging
          ? "rgba(255, 123, 41, 0.75)"
          : "rgba(78, 140, 124, 0.6)";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, this.outerRadius + 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Graduated Brass Vernier Circle
      this._drawVernierRing(ctx, c);

      // 4. Tribrach leveling plate & 3 knurled screws
      this._drawTribrach(ctx, c);

      // 5. Rotating Alidade, Spirit Level & Optical Telescope
      ctx.save();
      ctx.rotate(rad);
      this._drawAlidadeAndTelescope(ctx, c);
      ctx.restore();

      ctx.restore();

      // 6. Instrument nameplate & live azimuth readout
      this._drawReadoutLabel(ctx, theme, c);
    }

    _drawTripod(ctx, c) {
      const legAngles = [Math.PI * 0.5, Math.PI * 1.17, Math.PI * 1.83];
      ctx.save();
      for (const a of legAngles) {
        const lx = Math.cos(a) * 48;
        const ly = Math.sin(a) * 48;

        // Shadow
        ctx.strokeStyle = "rgba(0, 0, 0, 0.45)";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(2, 4);
        ctx.lineTo(lx + 3, ly + 5);
        ctx.stroke();

        // Hardwood / terracotta-stained leg
        ctx.strokeStyle = "#5B3A29";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(lx, ly);
        ctx.stroke();

        // Brass ferrule footpad
        ctx.fillStyle = c.moltenGold;
        ctx.strokeStyle = c.kilnCharcoal;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawVernierRing(ctx, c) {
      const r = this.outerRadius;
      ctx.save();

      // Outer bevel ring
      const ringGrad = ctx.createRadialGradient(0, 0, r - 14, 0, 0, r);
      ringGrad.addColorStop(0, "rgba(22, 18, 16, 0.85)");
      ringGrad.addColorStop(0.75, "rgba(62, 46, 36, 0.92)");
      ringGrad.addColorStop(1, "rgba(244, 185, 66, 0.45)");
      ctx.fillStyle = ringGrad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = c.moltenGold;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      // 72 degree ticks (every 5°)
      for (let i = 0; i < 72; i++) {
        const a = (i * Math.PI * 2) / 72;
        const isMajor = i % 9 === 0; // every 45°
        const isMid = i % 3 === 0;   // every 15°
        const inner = isMajor ? r - 12 : isMid ? r - 8 : r - 5;

        ctx.strokeStyle = isMajor
          ? c.moltenGold
          : isMid
          ? c.bisqueCream
          : "rgba(200, 184, 164, 0.45)";
        ctx.lineWidth = isMajor ? 1.6 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * (r - 1), Math.sin(a) * (r - 1));
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawTribrach(ctx, c) {
      ctx.save();
      // 3 leveling screw knobs
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 + Math.PI / 6;
        const sx = Math.cos(a) * 28;
        const sy = Math.sin(a) * 28;
        ctx.fillStyle = c.moltenGold;
        ctx.strokeStyle = c.kilnCharcoal;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(sx, sy, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Ceramic-enamel base plate
      ctx.fillStyle = "#2A211C";
      ctx.strokeStyle = c.terracotta;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    _drawAlidadeAndTelescope(ctx, c) {
      // Alidade yoke standards (left & right brackets)
      ctx.fillStyle = "#3E2F26";
      ctx.strokeStyle = c.moltenGold;
      ctx.lineWidth = 1.2;
      ctx.fillRect(-14, -15, 28, 30);
      ctx.strokeRect(-14, -15, 28, 30);

      // Spirit level bubble vial on side
      ctx.fillStyle = "#1D3B34";
      ctx.strokeStyle = c.celadonGlaze;
      ctx.lineWidth = 1;
      ctx.fillRect(-9, -12, 18, 4.5);
      ctx.strokeRect(-9, -12, 18, 4.5);
      ctx.fillStyle = "#9EE6CF";
      ctx.fillRect(-2, -11, 4, 2.5);

      // Main optical telescope barrel (pointing +X)
      const barrelGrad = ctx.createLinearGradient(0, -7, 0, 7);
      barrelGrad.addColorStop(0, "#D49B35");
      barrelGrad.addColorStop(0.45, "#F6D17A");
      barrelGrad.addColorStop(1, "#8D5E19");
      ctx.fillStyle = barrelGrad;
      ctx.strokeStyle = c.kilnCharcoal;
      ctx.lineWidth = 1.4;
      ctx.fillRect(-22, -6, 56, 12);
      ctx.strokeRect(-22, -6, 56, 12);

      // Eyepiece collar (-X)
      ctx.fillStyle = "#1E1815";
      ctx.fillRect(-27, -4.5, 6, 9);

      // Objective lens hood (+X)
      ctx.fillStyle = c.terracotta;
      ctx.strokeStyle = c.moltenGold;
      ctx.lineWidth = 1.2;
      ctx.fillRect(32, -8, 10, 16);
      ctx.strokeRect(32, -8, 10, 16);

      // Celadon-coated objective glass lens
      ctx.fillStyle = "#6AD1B8";
      ctx.beginPath();
      ctx.arc(42, 0, 4.5, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.fill();

      // Vernier index pointer needle
      ctx.fillStyle = c.kilnEmber;
      ctx.beginPath();
      ctx.moveTo(46, 0);
      ctx.lineTo(54, -3);
      ctx.lineTo(54, 3);
      ctx.closePath();
      ctx.fill();

      // Central trunnion cap
      ctx.fillStyle = c.bisqueCream;
      ctx.strokeStyle = c.kilnCharcoal;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    _drawScopeCone(ctx, rad, c) {
      const halfFov = ((this.fovDeg * 0.5) * Math.PI) / 180;
      const range = this.scopeRange;
      ctx.save();
      const coneGrad = ctx.createRadialGradient(this.x, this.y, 40, this.x, this.y, range);
      coneGrad.addColorStop(0, "rgba(78, 140, 124, 0.16)");
      coneGrad.addColorStop(0.65, "rgba(244, 185, 66, 0.07)");
      coneGrad.addColorStop(1, "rgba(78, 140, 124, 0.0)");

      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.arc(this.x, this.y, range, rad - halfFov, rad + halfFov);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(78, 140, 124, 0.28)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.x + Math.cos(rad - halfFov) * range, this.y + Math.sin(rad - halfFov) * range);
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.x + Math.cos(rad + halfFov) * range, this.y + Math.sin(rad + halfFov) * range);
      ctx.stroke();
      ctx.restore();
    }

    _drawSightingBeam(ctx, rad, c, t) {
      const startDist = 44;
      const beamLen = 420;
      const sx = this.x + Math.cos(rad) * startDist;
      const sy = this.y + Math.sin(rad) * startDist;
      const ex = this.x + Math.cos(rad) * beamLen;
      const ey = this.y + Math.sin(rad) * beamLen;

      ctx.save();
      // Soft outer thermal glow
      const glowGrad = ctx.createLinearGradient(sx, sy, ex, ey);
      glowGrad.addColorStop(0, "rgba(255, 123, 41, 0.42)");
      glowGrad.addColorStop(0.55, "rgba(244, 185, 66, 0.18)");
      glowGrad.addColorStop(1, "rgba(78, 140, 124, 0.0)");

      ctx.strokeStyle = glowGrad;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // Crisp collimated optical core
      const coreGrad = ctx.createLinearGradient(sx, sy, ex, ey);
      coreGrad.addColorStop(0, "rgba(255, 224, 150, 0.95)");
      coreGrad.addColorStop(0.5, "rgba(255, 123, 41, 0.7)");
      coreGrad.addColorStop(1, "rgba(78, 140, 124, 0.0)");

      ctx.strokeStyle = coreGrad;
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 6]);
      ctx.lineDashOffset = -(t * 28);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // Aperture flare
      ctx.fillStyle = "rgba(255, 220, 140, 0.85)";
      ctx.beginPath();
      ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawReadoutLabel(ctx, theme, c) {
      ctx.save();
      ctx.font = `11px ${theme.fonts.mono}`;
      ctx.textAlign = "center";
      ctx.fillStyle = c.rawKaolin;
      ctx.fillText(
        `${this.id} // ${this.azimuthDeg.toFixed(1).padStart(5, "0")}°`,
        this.x,
        this.y + this.outerRadius + 22
      );
      if (this.isPlayerNear || this.isDragging) {
        ctx.fillStyle = c.moltenGold;
        ctx.fillText("CALIBRATING", this.x, this.y - this.outerRadius - 14);
      }
      ctx.restore();
    }
  }

  ns.Theodolite = Theodolite;
})(window);
