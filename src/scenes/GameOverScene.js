export class GameOverScene {
  enter(params = {}) {
    this.score = params.score || 0;
    this.sunk = params.sunk || 0;
    this.objectivesDone = params.objectivesDone ?? 0;
    this.objectivesTotal = params.objectivesTotal ?? 4;
    this.won = Boolean(params.won);
  }

  update() {
    const { input, scenes, audio } = this.game;
    if (input.wasPressed(["Enter", "Space", "KeyR"])) {
      audio.playClick();
      scenes.switch("game");
    } else if (input.wasPressed("Escape")) {
      audio.playClick();
      scenes.switch("menu");
    }
  }

  render(ctx) {
    const { width, height } = this.game;
    const accuracy = this.shotsFired > 0 ? Math.round((this.hits / this.shotsFired) * 100) : 0;

    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = this.won ? "#4ade80" : "#f87171";
    ctx.font = "800 42px system-ui, -apple-system, sans-serif";
    ctx.fillText(this.won ? "AIRLOCK REACHED" : "HULL BREACHED", width / 2, height / 2 - 80);

    ctx.fillStyle = "#e0f2fe";
    ctx.font = "600 20px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(`FINAL SCORE : ${this.score}`, width / 2, height / 2 - 20);
    ctx.fillText(`HULL LEFT   : ${this.sunk} / 3`, width / 2, height / 2 + 12);
    ctx.fillText(`OBJECTIVES  : ${this.objectivesDone} / ${this.objectivesTotal}`, width / 2, height / 2 + 44);
    ctx.fillStyle = this.won ? "#86efac" : "#f87171";
    ctx.font = "600 15px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(
      this.won ? "NEXT STAGE READY: STAGE 2 — DEEP RESERVOIR" : "STATUS: RETRY LEVEL 1",
      width / 2,
      height / 2 + 80
    );

    ctx.fillStyle = "#38bdf8";
    ctx.font = "600 16px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("ENTER / SPACE: Play Again    ESC: Main Menu", width / 2, height / 2 + 114);
    ctx.restore();
  }
}
