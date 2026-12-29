export class MenuScene {
  enter() {
    this.pulse = 0;
  }

  update(dt) {
    this.pulse += dt;
    if (this.game.input.wasPressed(["Enter", "Space"])) {
      this.game.audio.playClick();
      this.game.scenes.switch("game");
    }
  }

  render(ctx) {
    const { width, height } = this.game;

    // Deep ocean backdrop
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(0.55, "#0c4a6e");
    grad.addColorStop(1, "#020617");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Animated sonar ring
    const ringRadius = 110 + Math.sin(this.pulse * 1.6) * 28;
    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, ringRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 185, 0, Math.PI * 2);
    ctx.stroke();

    // Title
    ctx.fillStyle = "#e0f2fe";
    ctx.font = "800 44px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DYNAMIC PERISCOPE", width / 2, height / 2 - 48);

    ctx.fillStyle = "#7dd3fc";
    ctx.font = "500 16px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("PAN: A/D or Arrows   ZOOM: W/S   FIRE: Space / Click", width / 2, height / 2 + 8);

    // Start prompt
    const alpha = 0.55 + 0.45 * Math.sin(this.pulse * 4);
    ctx.fillStyle = `rgba(56, 189, 248, ${alpha.toFixed(2)})`;
    ctx.font = "700 20px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("PRESS ENTER OR SPACE TO DIVE", width / 2, height / 2 + 78);

    ctx.fillStyle = "rgba(148, 163, 184, 0.8)";
    ctx.font = "500 13px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("Sink RED enemy vessels • Spare GREEN friendly ships", width / 2, height / 2 + 124);
    ctx.restore();
  }
}
