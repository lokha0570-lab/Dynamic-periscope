export class Torpedo {
  constructor({ startX, startY, targetX, targetY, worldTargetX, speed = 420 }) {
    this.startX = startX;
    this.startY = startY;
    this.targetX = targetX;
    this.targetY = targetY;
    this.worldTargetX = worldTargetX;
    this.speed = speed;
    this.progress = 0;
    this.distance = Math.hypot(targetX - startX, targetY - startY);
    this.alive = true;
    this.impacted = false;
  }

  update(dt) {
    if (!this.alive) return false;
    const step = (this.speed * dt) / Math.max(1, this.distance);
    this.progress += step;
    if (this.progress >= 1) {
      this.progress = 1;
      this.alive = false;
      this.impacted = true;
      return true;
    }
    return false;
  }

  getPosition() {
    const x = this.startX + (this.targetX - this.startX) * this.progress;
    const y = this.startY + (this.targetY - this.startY) * this.progress;
    return { x, y };
  }

  draw(ctx) {
    const { x, y } = this.getPosition();
    const radius = Math.max(2, 6 * (1 - this.progress * 0.65));

    // Bubble wake trail
    ctx.save();
    ctx.strokeStyle = "rgba(186, 230, 253, 0.55)";
    ctx.lineWidth = Math.max(1, radius * 0.9);
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.moveTo(this.startX, this.startY);
    ctx.lineTo(x, y);
    ctx.stroke();

    // Torpedo head
    ctx.setLineDash([]);
    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
