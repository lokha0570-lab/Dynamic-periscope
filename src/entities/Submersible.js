export class Submersible {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 20;
    this.accel = 720;
    this.drag = 0.92;
    this.maxSpeed = 280;
    this.facing = 1;
    this.facingScale = 1; // smooth horizontal flip interpolation
    this.tilt = 0;
    this.bobPhase = 0;
    this.wake = [];
    this.wakeTimer = 0;
    this.hull = 3;
    this.torque = 0; // 0..1 environmental pressure / drive load
    this.overloaded = false;
    this.invulnTimer = 0;
    this.propPhase = 0;
  }

  update(dt, input, level) {
    if (this.invulnTimer > 0) this.invulnTimer -= dt;

    let ax = 0;
    let ay = 0;
    if (input.isDown(["ArrowLeft", "KeyA"])) ax -= 1;
    if (input.isDown(["ArrowRight", "KeyD"])) ax += 1;
    if (input.isDown(["ArrowUp", "KeyW"])) ay -= 1;
    if (input.isDown(["ArrowDown", "KeyS"])) ay += 1;

    if (ax !== 0 || ay !== 0) {
      const len = Math.hypot(ax, ay);
      ax /= len;
      ay /= len;
      this.vx += ax * this.accel * dt;
      this.vy += ay * this.accel * dt;
      if (ax !== 0) this.facing = ax > 0 ? 1 : -1;
    }

    // Water drag & crisp micro-drift cutoff
    const dragFactor = Math.pow(this.drag, dt * 60);
    this.vx *= dragFactor;
    this.vy *= dragFactor;
    if (ax === 0 && Math.abs(this.vx) < 2) this.vx = 0;
    if (ay === 0 && Math.abs(this.vy) < 2) this.vy = 0;

    // Smooth vertical tilt & gentle idle bobbing
    const targetTilt = (this.vy / this.maxSpeed) * 0.22;
    this.tilt += (targetTilt - this.tilt) * Math.min(1, dt * 10);
    this.facingScale += (this.facing - this.facingScale) * Math.min(1, dt * 12);
    this.bobPhase += dt * 2.6;

    // Clamp max speed
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > this.maxSpeed) {
      const s = this.maxSpeed / speed;
      this.vx *= s;
      this.vy *= s;
    }

    // Subtle trailing thrust bubbles when moving
    this.wakeTimer -= dt;
    if (speed > 28 && this.wakeTimer <= 0) {
      this.wakeTimer = Math.max(0.04, 0.14 - (speed / this.maxSpeed) * 0.09);
      this.wake.push({
        x: this.x - this.facing * 24,
        y: this.y + (Math.random() - 0.5) * 8,
        r: 2 + Math.random() * 2.5,
        life: 0.45,
        maxLife: 0.45,
      });
    }
    for (const p of this.wake) {
      p.y -= 18 * dt;
      p.life -= dt;
    }
    this.wake = this.wake.filter((p) => p.life > 0);

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.propPhase += dt * (4 + speed * 0.08);

    // Constrain to playable boundaries
    const bounds = level.getBounds();
    if (this.x - this.radius < bounds.left) {
      this.x = bounds.left + this.radius;
      this.vx = Math.max(0, this.vx);
    }
    if (this.x + this.radius > bounds.right) {
      this.x = bounds.right - this.radius;
      this.vx = Math.min(0, this.vx);
    }
    if (this.y - this.radius < bounds.top) {
      this.y = bounds.top + this.radius;
      this.vy = Math.max(0, this.vy);
    }
    if (this.y + this.radius > bounds.bottom) {
      this.y = bounds.bottom - this.radius;
      this.vy = Math.min(0, this.vy);
    }

    // Resolve collisions against solid obstacles (including closed sluice gate)
    const solidObstacles = level.getSolidObstacles ? level.getSolidObstacles() : level.obstacles;
    let hitHazard = false;
    for (let pass = 0; pass < 2; pass++) {
      for (const obs of solidObstacles) {
        const closestX = Math.max(obs.x, Math.min(this.x, obs.x + obs.w));
        const closestY = Math.max(obs.y, Math.min(this.y, obs.y + obs.h));
        let dx = this.x - closestX;
        let dy = this.y - closestY;
        const distSq = dx * dx + dy * dy;

        if (distSq < this.radius * this.radius) {
          if (distSq === 0) {
            // Player center is inside the rectangle: push out along nearest edge
            const leftPen = this.x - obs.x;
            const rightPen = obs.x + obs.w - this.x;
            const topPen = this.y - obs.y;
            const bottomPen = obs.y + obs.h - this.y;
            const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
            if (minPen === leftPen) { this.x = obs.x - this.radius; this.vx = Math.min(0, this.vx); }
            else if (minPen === rightPen) { this.x = obs.x + obs.w + this.radius; this.vx = Math.max(0, this.vx); }
            else if (minPen === topPen) { this.y = obs.y - this.radius; this.vy = Math.min(0, this.vy); }
            else { this.y = obs.y + obs.h + this.radius; this.vy = Math.max(0, this.vy); }
          } else {
            const dist = Math.sqrt(distSq);
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = this.radius - dist;
            this.x += nx * overlap;
            this.y += ny * overlap;
            // Remove velocity component pushing into the obstacle
            const vn = this.vx * nx + this.vy * ny;
            if (vn < 0) {
              this.vx -= vn * nx;
              this.vy -= vn * ny;
            }
          }
        }
      }
    }

    // Apply gentle current vent forces & calculate environmental torque load
    let inCurrent = false;
    let fightingCurrent = false;
    if (level.currents) {
      for (const c of level.currents) {
        if (this.x > c.x && this.x < c.x + c.w && this.y > c.y && this.y < c.y + c.h) {
          this.vx += c.fx * dt;
          this.vy += c.fy * dt;
          inCurrent = true;
          if ((ax * c.fx + ay * c.fy) < 0) fightingCurrent = true;
        }
      }
    }

    // Torque responds to depth pressure, active currents, and flywheel load
    const depthPressure = Math.max(0, (this.y - level.wallThickness) / (level.height - level.wallThickness * 2)) * 0.25;
    const flywheelLoad = level.flywheel && level.flywheel.engaged && level.flywheel.angularVel > 0.2 ? 0.42 : 0;
    const currentLoad = fightingCurrent ? 0.55 : inCurrent ? 0.28 : 0;
    const targetLoad = Math.min(1, depthPressure + currentLoad + flywheelLoad);

    const rate = targetLoad > this.torque ? 0.9 : 0.65;
    this.torque += (targetLoad - this.torque) * Math.min(1, dt * rate * 2.2);
    this.overloaded = this.torque >= 0.78;

    // Slight underwater resistance when torque is high
    if (this.overloaded) {
      const resist = Math.pow(0.95, dt * 60);
      this.vx *= resist;
      this.vy *= resist;
    }

    // Check turbine hazard collision
    for (const t of level.turbines) {
      const dx = this.x - t.x;
      const dy = this.y - t.y;
      const dist = Math.hypot(dx, dy);
      const minDist = this.radius + t.radius - 6;
      if (dist < minDist) {
        const nx = dx / (dist || 1);
        const ny = dy / (dist || 1);
        this.x = t.x + nx * (minDist + 4);
        this.y = t.y + ny * (minDist + 4);
        this.vx = nx * 210;
        this.vy = ny * 210;
        if (this.invulnTimer <= 0) {
          this.hull = Math.max(0, this.hull - 1);
          this.invulnTimer = 1.2;
          hitHazard = true;
        }
      }
    }

    // Re-clamp to playable boundaries after all obstacle & turbine pushbacks
    if (this.x - this.radius < bounds.left) {
      this.x = bounds.left + this.radius;
      this.vx = Math.max(0, this.vx);
    }
    if (this.x + this.radius > bounds.right) {
      this.x = bounds.right - this.radius;
      this.vx = Math.min(0, this.vx);
    }
    if (this.y - this.radius < bounds.top) {
      this.y = bounds.top + this.radius;
      this.vy = Math.max(0, this.vy);
    }
    if (this.y + this.radius > bounds.bottom) {
      this.y = bounds.bottom - this.radius;
      this.vy = Math.min(0, this.vy);
    }

    return hitHazard;
  }

  render(ctx) {
    // Draw soft trailing thrust bubbles behind craft
    for (const p of this.wake) {
      ctx.save();
      ctx.globalAlpha = (p.life / p.maxLife) * 0.45;
      ctx.fillStyle = "#bae6fd";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const idleBob = Math.sin(this.bobPhase) * 2.2;
    ctx.save();
    ctx.translate(this.x, this.y + idleBob);

    // Subtle headlight cone
    ctx.save();
    ctx.scale(this.facingScale >= 0 ? Math.max(0.15, this.facingScale) : Math.min(-0.15, this.facingScale), 1);
    const beamGrad = ctx.createRadialGradient(18, 0, 4, 18, 0, 170);
    beamGrad.addColorStop(0, "rgba(186, 230, 253, 0.28)");
    beamGrad.addColorStop(1, "rgba(186, 230, 253, 0)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.lineTo(185, -62);
    ctx.lineTo(185, 62);
    ctx.lineTo(14, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 12) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    ctx.scale(this.facingScale >= 0 ? Math.max(0.15, this.facingScale) : Math.min(-0.15, this.facingScale), 1);
    ctx.rotate(this.tilt * (this.facingScale >= 0 ? 1 : -1));

    // Propeller
    const propH = 8 + Math.sin(this.propPhase) * 4;
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-26, -propH);
    ctx.lineTo(-26, propH);
    ctx.stroke();

    // Periscope mast
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(2, -12);
    ctx.lineTo(2, -24);
    ctx.lineTo(10, -24);
    ctx.stroke();

    // Hull body
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Viewport
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(10, -1, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#bae6fd";
    ctx.beginPath();
    ctx.arc(11.5, -2.5, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
