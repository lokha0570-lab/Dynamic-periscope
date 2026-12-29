export class Ship {
  constructor({ x, y, width, height, speed, type = "enemy", direction = 1, points = 100 }) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.speed = speed;
    this.type = type; // "enemy" | "friendly"
    this.direction = direction; // 1 right, -1 left
    this.points = points;
    this.alive = true;
    this.sinking = false;
    this.sinkProgress = 0;
    this.bobPhase = Math.random() * Math.PI * 2;
  }

  update(dt, worldWidth) {
    this.bobPhase += dt * 2.2;
    if (this.sinking) {
      this.sinkProgress += dt * 0.9;
      this.y += dt * 26;
      if (this.sinkProgress >= 1) {
        this.alive = false;
      }
      return;
    }

    this.x += this.speed * this.direction * dt;
    if (this.direction > 0 && this.x > worldWidth + this.width + 80) {
      this.alive = false;
    } else if (this.direction < 0 && this.x < -this.width - 80) {
      this.alive = false;
    }
  }

  hitTest(wx, wy, radius = 16) {
    if (!this.alive || this.sinking) return false;
    const left = this.x - this.width / 2 - radius;
    const right = this.x + this.width / 2 + radius;
    const top = this.y - this.height - radius;
    const bottom = this.y + radius;
    return wx >= left && wx <= right && wy >= top && wy <= bottom;
  }

  draw(ctx, screenX, horizonY, scale) {
    if (!this.alive) return;
    const bob = Math.sin(this.bobPhase) * 2.5 * scale;
    const w = this.width * scale;
    const h = this.height * scale;
    const y = horizonY + bob + this.sinkProgress * h * 0.85;

    ctx.save();
    ctx.translate(screenX, y);
    if (this.sinking) {
      ctx.rotate(this.direction * this.sinkProgress * 0.35);
      ctx.globalAlpha = Math.max(0, 1 - this.sinkProgress * 0.85);
    }

    const hullColor = this.type === "enemy" ? "#334155" : "#475569";
    const deckColor = this.type === "enemy" ? "#1e293b" : "#cbd5e1";
    const flagColor = this.type === "enemy" ? "#ef4444" : "#22c55e";

    // Hull
    ctx.fillStyle = hullColor;
    ctx.beginPath();
    ctx.moveTo(-w * 0.52, -h * 0.28);
    ctx.lineTo(w * 0.52, -h * 0.28);
    ctx.lineTo(w * 0.42, h * 0.08);
    ctx.lineTo(-w * 0.42, h * 0.08);
    ctx.closePath();
    ctx.fill();

    // Superstructure
    ctx.fillStyle = deckColor;
    ctx.fillRect(-w * 0.22, -h * 0.65, w * 0.44, h * 0.38);
    ctx.fillRect(-w * 0.08, -h * 0.92, w * 0.16, h * 0.28);

    // Flag / identifier mast
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = Math.max(1, 2 * scale);
    ctx.beginPath();
    ctx.moveTo(w * 0.14 * this.direction, -h * 0.65);
    ctx.lineTo(w * 0.14 * this.direction, -h * 1.15);
    ctx.stroke();

    ctx.fillStyle = flagColor;
    ctx.fillRect(
      w * 0.14 * this.direction,
      -h * 1.15,
      w * 0.16 * this.direction,
      h * 0.18
    );

    // Smokestack glow for enemies
    if (this.type === "enemy") {
      ctx.fillStyle = "rgba(248, 113, 113, 0.35)";
      ctx.fillRect(-w * 0.04, -h * 1.04, w * 0.08, h * 0.12);
    }

    ctx.restore();
  }
}
