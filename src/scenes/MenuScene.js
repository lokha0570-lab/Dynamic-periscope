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

    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "#062032");
    grad.addColorStop(0.55, "#0b3149");
    grad.addColorStop(1, "#020617");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle sonar rings
    ctx.save();
    const r = 120 + Math.sin(this.pulse * 1.5) * 24;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.2)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, 195, 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "600 14px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("LEVEL 1  •  UNDERWATER HYDROELECTRIC FACILITY", width / 2, height / 2 - 92);

    ctx.fillStyle = "#e0f2fe";
    ctx.font = "800 44px system-ui, -apple-system, sans-serif";
    ctx.fillText("DYNAMIC PERISCOPE", width / 2, height / 2 - 42);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "500 15px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("Navigate past spinning turbines & concrete bulkheads", width / 2, height / 2 + 6);
    ctx.fillText("Follow the illuminated cyan route to the Exit Airlock", width / 2, height / 2 + 30);

    // Styled Start button badge
    const bw = 340;
    const bh = 48;
    const bx = width / 2 - bw / 2;
    const by = height / 2 + 64;
    const alpha = 0.72 + 0.28 * Math.sin(this.pulse * 4);

    ctx.fillStyle = "rgba(14, 165, 233, 0.2)";
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(2)})`;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(bx, by, bw, bh);

    ctx.fillStyle = "#e0f2fe";
    ctx.font = "700 18px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("PRESS ENTER OR SPACE TO START", width / 2, by + 30);
    ctx.restore();
  }
}
