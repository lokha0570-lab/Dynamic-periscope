import { Ship } from "../entities/Ship.js";
import { Torpedo } from "../entities/Torpedo.js";
import { HUD } from "../ui/HUD.js";

export class GameScene {
  constructor() {
    this.hud = new HUD();
    this.worldWidth = 2400;
  }

  enter() {
    this.cameraX = this.worldWidth / 2;
    this.zoom = 1.0;
    this.score = 0;
    this.lives = 3;
    this.timeLeft = 90;
    this.ships = [];
    this.torpedoes = [];
    this.splashes = [];
    this.maxAmmo = 5;
    this.ammo = this.maxAmmo;
    this.reloading = false;
    this.reloadTimer = 0;
    this.fireCooldown = 0;
    this.spawnTimer = 0.5;
    this.waveTime = 0;
    this.shotsFired = 0;
    this.hits = 0;
    this.sunk = 0;

    this._onClick = () => this.fireTorpedo();
    this._onWheel = (e) => {
      e.preventDefault();
      this.zoom = Math.max(0.8, Math.min(2.2, this.zoom - Math.sign(e.deltaY) * 0.12));
    };

    this.game.canvas.addEventListener("click", this._onClick);
    this.game.canvas.addEventListener("wheel", this._onWheel, { passive: false });

    // Seed initial vessels
    for (let i = 0; i < 4; i++) {
      this._spawnShip(true);
    }
  }

  exit() {
    if (this._onClick) {
      this.game.canvas.removeEventListener("click", this._onClick);
    }
    if (this._onWheel) {
      this.game.canvas.removeEventListener("wheel", this._onWheel);
    }
  }

  _spawnShip(randomX = false) {
    const isFriendly = Math.random() < 0.28;
    const direction = Math.random() < 0.5 ? 1 : -1;
    const width = isFriendly ? 96 : 112 + Math.random() * 28;
    const height = isFriendly ? 44 : 50 + Math.random() * 14;
    const speed = isFriendly ? 45 + Math.random() * 25 : 55 + Math.random() * 55;
    const x = randomX
      ? 200 + Math.random() * (this.worldWidth - 400)
      : direction > 0
      ? -width
      : this.worldWidth + width;

    this.ships.push(
      new Ship({
        x,
        y: this.game.height * 0.48,
        width,
        height,
        speed,
        type: isFriendly ? "friendly" : "enemy",
        direction,
        points: isFriendly ? -150 : 100 + Math.round(speed),
      })
    );
  }

  fireTorpedo() {
    if (this.game.scenes.current !== this) return;
    if (this.reloading || this.fireCooldown > 0) return;

    if (this.ammo <= 0) {
      this.reloading = true;
      this.reloadTimer = 1.8;
      return;
    }

    const { width, height } = this.game;
    this.ammo -= 1;
    this.shotsFired += 1;
    this.fireCooldown = 0.28;
    this.game.audio.playJump();

    this.torpedoes.push(
      new Torpedo({
        startX: width / 2,
        startY: height - 18,
        targetX: width / 2,
        targetY: height * 0.48,
        worldTargetX: this.cameraX,
        speed: 440,
      })
    );

    if (this.ammo <= 0) {
      this.reloading = true;
      this.reloadTimer = 1.8;
    }
  }

  update(dt) {
    const { input, scenes, height } = this.game;

    if (input.wasPressed(["KeyP", "Escape"])) {
      this.game.audio.playClick();
      scenes.push("pause");
      return;
    }

    this.waveTime += dt;
    this.timeLeft -= dt;
    if (this.fireCooldown > 0) this.fireCooldown -= dt;

    if (this.reloading) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) {
        this.reloading = false;
        this.ammo = this.maxAmmo;
        this.game.audio.playCoin();
      }
    }

    // Pan periscope left/right
    const panSpeed = 420 / this.zoom;
    if (input.isDown(["ArrowLeft", "KeyA"])) {
      this.cameraX -= panSpeed * dt;
    }
    if (input.isDown(["ArrowRight", "KeyD"])) {
      this.cameraX += panSpeed * dt;
    }
    // Wrap camera 360 degrees
    if (this.cameraX < 0) this.cameraX += this.worldWidth;
    if (this.cameraX >= this.worldWidth) this.cameraX -= this.worldWidth;

    // Dynamic zoom
    if (input.isDown(["ArrowUp", "KeyW"])) {
      this.zoom = Math.min(2.2, this.zoom + 0.9 * dt);
    }
    if (input.isDown(["ArrowDown", "KeyS"])) {
      this.zoom = Math.max(0.8, this.zoom - 0.9 * dt);
    }

    if (input.wasPressed("Space")) {
      this.fireTorpedo();
    }

    // Spawn vessels periodically
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.ships.length < 8) {
      this._spawnShip(false);
      this.spawnTimer = 1.8 + Math.random() * 1.8;
    }

    // Update ships
    for (const ship of this.ships) {
      ship.update(dt, this.worldWidth);
    }
    this.ships = this.ships.filter((s) => s.alive);

    // Update torpedoes
    for (const torp of this.torpedoes) {
      const impacted = torp.update(dt);
      if (impacted) {
        this._handleImpact(torp.worldTargetX, height * 0.48);
      }
    }
    this.torpedoes = this.torpedoes.filter((t) => t.alive);

    // Update splashes
    for (const splash of this.splashes) {
      splash.life -= dt;
    }
    this.splashes = this.splashes.filter((s) => s.life > 0);

    // End conditions
    if (this.lives <= 0 || this.timeLeft <= 0) {
      const won = this.lives > 0 && this.score >= 300;
      if (won) this.game.audio.playWin();
      scenes.switch("gameover", {
        score: this.score,
        sunk: this.sunk,
        shotsFired: this.shotsFired,
        hits: this.hits,
        won,
      });
    }
  }

  _handleImpact(worldX, impactY) {
    let hitShip = null;
    for (const ship of this.ships) {
      const dx = Math.abs(this._wrappedDeltaX(ship.x, worldX));
      if (!ship.sinking && ship.alive && dx <= ship.width * 0.55) {
        hitShip = ship;
        break;
      }
    }

    this.splashes.push({
      worldX,
      y: impactY,
      life: 0.55,
      maxLife: 0.55,
      hit: Boolean(hitShip),
      color: hitShip ? (hitShip.type === "enemy" ? "#fb923c" : "#f87171") : "#bae6fd",
    });

    if (hitShip) {
      hitShip.sinking = true;
      this.hits += 1;
      if (hitShip.type === "enemy") {
        this.score += hitShip.points;
        this.sunk += 1;
        this.game.audio.playCoin();
      } else {
        this.score = Math.max(0, this.score + hitShip.points);
        this.lives = Math.max(0, this.lives - 1);
        this.game.audio.playHit();
      }
    }
  }

  _wrappedDeltaX(x, center) {
    let dx = x - center;
    if (dx > this.worldWidth / 2) dx -= this.worldWidth;
    if (dx < -this.worldWidth / 2) dx += this.worldWidth;
    return dx;
  }

  render(ctx) {
    const { width, height } = this.game;
    const horizonY = height * 0.48;

    // Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, "#0f172a");
    skyGrad.addColorStop(0.65, "#1e3a5f");
    skyGrad.addColorStop(1, "#38bdf8");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, horizonY);

    // Subtle distant clouds/fog
    ctx.fillStyle = "rgba(226, 232, 240, 0.08)";
    for (let i = 0; i < 6; i++) {
      const cx = ((((i * 420) - this.cameraX * 0.35) % (width + 260)) + (width + 260)) % (width + 260) - 130;
      ctx.beginPath();
      ctx.ellipse(cx, horizonY - 60 - (i % 3) * 28, 120, 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ocean gradient
    const seaGrad = ctx.createLinearGradient(0, horizonY, 0, height);
    seaGrad.addColorStop(0, "#0369a1");
    seaGrad.addColorStop(0.45, "#0c4a6e");
    seaGrad.addColorStop(1, "#020617");
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    // Ships on horizon
    for (const ship of this.ships) {
      const dx = this._wrappedDeltaX(ship.x, this.cameraX);
      const screenX = width / 2 + dx * this.zoom;
      if (screenX < -220 || screenX > width + 220) continue;
      ship.draw(ctx, screenX, horizonY, this.zoom);
    }

    // Animated wave sheen line
    ctx.strokeStyle = "rgba(186, 230, 253, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 24) {
      const wy = horizonY + Math.sin(this.waveTime * 2.5 + (x + this.cameraX) * 0.025) * 3;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();

    // Torpedoes
    for (const torp of this.torpedoes) {
      torp.draw(ctx);
    }

    // Impact splashes
    for (const splash of this.splashes) {
      const dx = this._wrappedDeltaX(splash.worldX, this.cameraX);
      const sx = width / 2 + dx * this.zoom;
      const t = 1 - splash.life / splash.maxLife;
      ctx.save();
      ctx.globalAlpha = 1 - t;
      ctx.fillStyle = splash.color;
      ctx.beginPath();
      ctx.arc(sx, splash.y - t * 28, 12 + t * 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Periscope vignette mask + reticle
    this._renderPeriscopeOverlay(ctx, width, height);

    // HUD
    const bearing = (this.cameraX / this.worldWidth) * 360;
    this.hud.render(ctx, width, height, {
      score: this.score,
      ammo: this.ammo,
      maxAmmo: this.maxAmmo,
      lives: this.lives,
      timeLeft: this.timeLeft,
      bearing,
      zoom: this.zoom,
      muted: this.game.audio.muted,
      reloading: this.reloading,
    });
  }

  _renderPeriscopeOverlay(ctx, width, height) {
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) * 0.46;

    // Outer mask
    ctx.save();
    ctx.fillStyle = "rgba(2, 6, 23, 0.88)";
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    ctx.arc(cx, cy, radius, 0, Math.PI * 2, true);
    ctx.fill();

    // Scope ring
    ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Crosshairs
    ctx.strokeStyle = "rgba(56, 189, 248, 0.65)";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(cx - radius + 16, cy - height * 0.02);
    ctx.lineTo(cx + radius - 16, cy - height * 0.02);
    ctx.moveTo(cx, cy - radius + 16);
    ctx.lineTo(cx, cy + radius - 16);
    ctx.stroke();

    // Range ticks along horizontal crosshair
    for (let i = -5; i <= 5; i++) {
      if (i === 0) continue;
      const tx = cx + i * 32;
      const tickH = i % 2 === 0 ? 10 : 5;
      ctx.beginPath();
      ctx.moveTo(tx, cy - height * 0.02 - tickH);
      ctx.lineTo(tx, cy - height * 0.02 + tickH);
      ctx.stroke();
    }

    // Center aiming diamond
    ctx.strokeStyle = "#f87171";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy - height * 0.02, 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }
}
