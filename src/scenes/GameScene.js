import { Level1 } from "../world/Level1.js";
import { Level2 } from "../world/Level2.js";
import { Submersible } from "../entities/Submersible.js";
import { HUD } from "../ui/HUD.js";

export class GameScene {
  constructor() {
    this.hud = new HUD();
  }

  enter(params = {}) {
    this.levelNum = params.level || 1;
    this.level = this.levelNum === 2 ? new Level2() : new Level1();
    this.player = new Submersible(this.level.spawn.x, this.level.spawn.y);
    this.game.audio.startAmbience();
    this.cameraX = 0;
    this.cameraY = 0;
    this.time = 0;
    this.completing = false;
    this.completeTimer = 0;
    this.completeDuration = 0.9;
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
      this.game.audio.updateMovementSound(0);
      this.game.audio.playClick();
      scenes.push("pause");
      return;
    }

    this.time += dt;

    // Play level completion animation before switching to summary screen
    if (this.completing) {
      this.completeTimer += dt;
      this.game.audio.updateMovementSound(0);
      const e = this.level.exit;
      const tx = e.x + e.width / 2;
      const ty = e.y + e.height / 2;
      this.player.x += (tx - this.player.x) * Math.min(1, dt * 6);
      this.player.y += (ty - this.player.y) * Math.min(1, dt * 6);
      if (this.completeTimer >= this.completeDuration) {
        const objDone =
          (this.level.circuit && this.level.circuit.solved ? 1 : 0) +
          (this.level.spotlight && this.level.spotlight.activated ? 1 : 0) +
          (this.level.sluiceGate && this.level.sluiceGate.openProgress > 0.7 ? 1 : 0) +
          1;
        scenes.switch("gameover", {
          score: Math.round(Math.max(100, 1000 - this.time * 6 + this.player.hull * 150 + objDone * 120)),
          sunk: this.player.hull,
          objectivesDone: objDone,
          objectivesTotal: 4,
          levelNum: this.levelNum,
          won: true,
        });
      }
      return;
    }

    const spinPressed = input.isDown(["KeyE", "Space"]);
    const prismDir = (input.isDown("KeyE") ? 1 : 0) - (input.isDown("KeyQ") ? 1 : 0);
    const toggleCircuit = input.wasPressed("KeyF");
    const spottedHit = this.level.update(dt, this.player, spinPressed, prismDir, toggleCircuit);
    if (toggleCircuit && this.level.circuit && this.level.circuit.solved) {
      this.game.audio.playCoin();
    }

    const hitHazard = this.player.update(dt, input, this.level);
    if (hitHazard || spottedHit) {
      this.game.audio.playHit();
    }

    // Modulate underwater propeller sound by player speed
    const speedRatio = Math.hypot(this.player.vx, this.player.vy) / this.player.maxSpeed;
    this.game.audio.updateMovementSound(speedRatio);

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

    if (inExit && !this.completing) {
      this.completing = true;
      this.completeTimer = 0;
      this.game.audio.playWin();
      return;
    }

    if (this.player.hull <= 0) {
      const objDone =
        (this.level.circuit && this.level.circuit.solved ? 1 : 0) +
        (this.level.spotlight && this.level.spotlight.activated ? 1 : 0) +
        (this.level.sluiceGate && this.level.sluiceGate.openProgress > 0.7 ? 1 : 0);
      scenes.switch("gameover", {
        score: Math.round((this.player.x / this.level.width) * 400 + objDone * 100),
        sunk: 0,
        objectivesDone: objDone,
        objectivesTotal: 4,
        levelNum: this.levelNum,
        won: false,
      });
    }
  }

  exit() {
    this.game.audio.updateMovementSound(0);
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

    // Clear exposure / hiding feedback right above player
    if (this.level.isExposed || (this.level.visibility || 0) > 0.05) {
      const vis = this.level.visibility || 0;
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillStyle = vis >= 0.75 ? "#f87171" : this.level.isExposed ? "#fbbf24" : "#86efac";
      const label = vis >= 0.75 ? "DETECTED!" : this.level.isExposed ? "EXPOSED" : "HIDING...";
      ctx.fillText(label, this.player.x, this.player.y - 34);
      ctx.restore();
    }

    ctx.restore();

    // Level completion glow ring & banner overlay
    if (this.completing) {
      const t = Math.min(1, this.completeTimer / this.completeDuration);
      ctx.save();
      ctx.fillStyle = `rgba(34, 197, 94, ${(t * 0.28).toFixed(2)})`;
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = `rgba(134, 239, 172, ${(1 - t).toFixed(2)})`;
      ctx.lineWidth = 6 * (1 - t) + 1;
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, 40 + t * 260, 0, Math.PI * 2);
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#86efac";
      ctx.font = "800 32px system-ui, -apple-system, sans-serif";
      ctx.fillText(`LEVEL ${this.levelNum} COMPLETE`, width / 2, height / 2 + 10);
      ctx.restore();
    }

    // HUD
    const progress = Math.max(
      0,
      Math.min(1, (this.player.x - this.level.spawn.x) / (this.level.exit.x - this.level.spawn.x))
    );
    const objectives = [
      { label: "Power Circuit (F)", done: Boolean(this.level.circuit && this.level.circuit.solved) },
      { label: "Align Prism (Q/E)", done: Boolean(this.level.spotlight && this.level.spotlight.activated) },
      { label: "Open Gate (E/Space)", done: Boolean(this.level.sluiceGate && this.level.sluiceGate.openProgress > 0.7) },
      { label: "Reach Exit Airlock", done: false },
    ];

    this.hud.render(ctx, width, height, {
      levelLabel: this.levelNum === 2 ? "LVL 2: SPLIT LANES" : "LVL 1: HYDRO FACILITY",
      hull: this.player.hull,
      torque: this.player.torque,
      overloaded: this.player.overloaded,
      progress,
      elapsed: this.time,
      muted: this.game.audio.muted,
      level: this.level,
      player: this.player,
      visibility: this.level.visibility || 0,
      isExposed: Boolean(this.level.isExposed),
      objectives,
    });
  }
}
