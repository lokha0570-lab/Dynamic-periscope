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
    ctx.fillStyle = "rgba(2, 6, 23, 0.7)";
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = "center";
    ctx.fillStyle = "#e0f2fe";
    ctx.font = "800 36px system-ui, -apple-system, sans-serif";
    ctx.fillText("PAUSED", width / 2, height / 2 - 42);

    ctx.fillStyle = "#7dd3fc";
    ctx.font = "600 16px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("P / Enter: Resume    R: Restart    Q: Menu", width / 2, height / 2 + 16);
    ctx.restore();
  }
}
