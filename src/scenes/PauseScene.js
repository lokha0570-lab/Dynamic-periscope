export class PauseScene {
  update() {
    const { input, scenes, audio } = this.game;
    if (input.wasPressed(["KeyP", "Escape", "Enter"])) {
      audio.playClick();
      scenes.pop();
    } else if (input.wasPressed("KeyR")) {
      audio.playClick();
      scenes.switch("game");
    } else if (input.wasPressed("KeyQ")) {
      audio.playClick();
      scenes.switch("menu");
    }
  }

  render(ctx) {
    const { width, height } = this.game;
    ctx.save();
    ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
    ctx.fillRect(0, 0, width, height);

    // Framed pause panel matching HUD aesthetic
    const pw = 460;
    const ph = 180;
    const px = width / 2 - pw / 2;
    const py = height / 2 - ph / 2;
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
    ctx.lineWidth = 2;
    ctx.strokeRect(px, py, pw, ph);

    ctx.textAlign = "center";
    ctx.fillStyle = "#e0f2fe";
    ctx.font = "800 34px system-ui, -apple-system, sans-serif";
    ctx.fillText("PAUSED", width / 2, py + 64);

    ctx.fillStyle = "#7dd3fc";
    ctx.font = "600 14px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("P / ENTER: Resume   •   R: Restart   •   Q: Menu", width / 2, py + 114);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 12px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("M: Toggle Audio   •   WASD / Arrows: Move", width / 2, py + 144);
    ctx.restore();
  }
}
