export class GameOverScene {
  enter(params = {}) {
    this.score = params.score || 0;
    this.sunk = params.sunk || 0;
    this.objectivesDone = params.objectivesDone ?? 0;
    this.objectivesTotal = params.objectivesTotal ?? 4;
    this.levelNum = params.levelNum || 1;
    this.won = Boolean(params.won);
  }

  update() {
    const { input, scenes, audio } = this.game;
    if (input.wasPressed(["Enter", "Space"])) {
      audio.playClick();
      const nextLevel = this.won && this.levelNum === 1 ? 2 : this.levelNum;
      scenes.switch("game", { level: nextLevel });
    } else if (input.wasPressed("KeyR")) {
      audio.playClick();
      scenes.switch("game", { level: this.levelNum });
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
    // Framed summary card matching HUD aesthetic
    const cw = 520;
    const ch = 300;
    const cx = width / 2 - cw / 2;
    const cy = height / 2 - ch / 2;
    ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
    ctx.fillRect(cx, cy, cw, ch);
    ctx.strokeStyle = this.won ? "rgba(74, 222, 128, 0.55)" : "rgba(248, 113, 113, 0.55)";
    ctx.lineWidth = 2;
    ctx.strokeRect(cx, cy, cw, ch);

    ctx.textAlign = "center";
    ctx.fillStyle = this.won ? "#4ade80" : "#f87171";
    ctx.font = "800 36px system-ui, -apple-system, sans-serif";
    ctx.fillText(this.won ? "AIRLOCK REACHED" : "HULL BREACHED", width / 2, cy + 58);

    ctx.fillStyle = "#e0f2fe";
    ctx.font = "600 18px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(`FINAL SCORE : ${this.score}`, width / 2, cy + 112);
    ctx.fillText(`HULL LEFT   : ${this.sunk} / 3`, width / 2, cy + 144);
    ctx.fillText(`OBJECTIVES  : ${this.objectivesDone} / ${this.objectivesTotal}`, width / 2, cy + 176);
    ctx.fillStyle = this.won ? "#86efac" : "#f87171";
    ctx.font = "600 14px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(
      this.won
        ? this.levelNum === 1
          ? "PRESS ENTER FOR LEVEL 2: SPLIT LANES"
          : "ALL STAGES CLEARED — PRESS ENTER TO REPLAY"
        : `STATUS: RETRY LEVEL ${this.levelNum}`,
      width / 2,
      cy + 216
    );

    ctx.fillStyle = "#38bdf8";
    ctx.font = "600 13px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("ENTER / SPACE: Continue   •   R: Retry   •   ESC: Main Menu", width / 2, cy + 260);
    ctx.restore();
  }
}
