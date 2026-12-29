import { Level1 } from "../world/Level1.js";
import { Submersible } from "../entities/Submersible.js";
import { HUD } from "../ui/HUD.js";

export class GameScene {
  constructor() {
    this.hud = new HUD();
  }

  enter() {
    this.level = new Level1();
    this.player = new Submersible(this.level.spawn.x, this.level.spawn.y);
    this.cameraX = 0;
    this.cameraY = 0;
    this.time = 0;
    this.bubbles = [];
    for (let i = 0; i < 36; i++) {
      this.bubbles.push({
        x: Math.random() * this.level.width,
        y: Math.random() * this.level.height,
        r: 1.5 + Math.random() * 3,
        speed: 18 + Math.random() * 28,
      });
    }
  }

  update(dt) {
    const { input, scenes, width, height } = this.game;

    if (input.wasPressed(["KeyP", "Escape"])) {
      this.game.audio.playClick();
      scenes.push("pause");
      return;
    }

    this.time += dt;
    this.level.update(dt);

    const hitHazard = this.player.update(dt, input, this.level);
    if (hitHazard) {
      this.game.audio.playHit();
    }

    // Ambient bubbles
    for (const b of this.bubbles) {
      b.y -= b.speed * dt;
      if (b.y < this.level.wallThickness) {
        b.y = this.level.height - this.level.wallThickness;
        b.x = Math.random() * this.level.width;
      }
    }

    // Smooth camera follow clamped to level bounds
    const targetX = this.player.x - width / 2;
    const maxCamX = Math.max(0, this.level.width - width);
    const clampedX = Math.max(0, Math.min(maxCamX, targetX));
    this.cameraX += (clampedX - this.cameraX) * Math.min(1, dt * 6);

    const targetY = this.player.y - height / 2;
    const maxCamY = Math.max(0, this.level.height - height);
    const clampedY = Math.max(0, Math.min(maxCamY, targetY));
    this.cameraY += (clampedY - this.cameraY) * Math.min(1, dt * 6);

    // Check exit airlock reached
    const e = this.level.exit;
    const inExit =
      this.player.x + this.player.radius > e.x &&
      this.player.x - this.player.radius < e.x + e.width &&
      this.player.y + this.player.radius > e.y &&
      this.player.y - this.player.radius < e.y + e.height;

    if (inExit) {
      this.game.audio.playWin();
      scenes.switch("gameover", {
        score: Math.round(Math.max(100, 1000 - this.time * 8 + this.player.hull * 150)),
        sunk: this.player.hull,
        shotsFired: 1,
        hits: 1,
        won: true,
      });
      return;
    }

    if (this.player.hull <= 0) {
      scenes.switch("gameover", {
        score: Math.round((this.player.x / this.level.width) * 400),
        sunk: 0,
        shotsFired: 1,
        hits: 0,
        won: false,
      });
    }
  }

  render(ctx) {
    const { width, height } = this.game;

    ctx.save();
    ctx.translate(-this.cameraX, -this.cameraY);

    // Underwater hydroelectric facility environment
    this.level.render(ctx, this.cameraX, width, height, this.time);

    // Ambient bubbles
    ctx.fillStyle = "rgba(186, 230, 253, 0.25)";
    for (const b of this.bubbles) {
      if (b.x < this.cameraX - 10 || b.x > this.cameraX + width + 10) continue;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player submersible
    this.player.render(ctx);

    ctx.restore();

    // Subtle underwater vignette
    const vig = ctx.createRadialGradient(
      width / 2,
      height / 2,
      height * 0.3,
      width / 2,
      height / 2,
      width * 0.65
    );
    vig.addColorStop(0, "rgba(2, 6, 23, 0)");
    vig.addColorStop(1, "rgba(2, 6, 23, 0.45)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);

    // HUD
    const progress = Math.max(
      0,
      Math.min(1, (this.player.x - this.level.spawn.x) / (this.level.exit.x - this.level.spawn.x))
    );
    this.hud.render(ctx, width, height, {
      levelLabel: "LVL 1: HYDRO FACILITY",
      hull: this.player.hull,
      progress,
      elapsed: this.time,
      muted: this.game.audio.muted,
    });
  }
}
