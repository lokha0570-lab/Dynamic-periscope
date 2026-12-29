export class BootScene {
  enter() {
    this.timer = 0;
    this.ready = false;
    this.game.assets.preload({ images: [], json: [] }).finally(() => {
      this.ready = true;
    });
  }

  update(dt) {
    this.timer += dt;
    if (this.ready && this.timer >= 0.35) {
      this.game.scenes.switch("menu");
    }
  }

  render(ctx) {
    const { width, height } = this.game;
    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "600 22px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.fillText("INITIALIZING PERISCOPE...", width / 2, height / 2 - 20);

    const barW = 280;
    const barH = 12;
    const x = width / 2 - barW / 2;
    const y = height / 2 + 10;

    ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
    ctx.strokeRect(x, y, barW, barH);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(x + 2, y + 2, (barW - 4) * this.game.assets.progress, barH - 4);
  }
}
