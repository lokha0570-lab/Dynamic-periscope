export class HUD {
  render(ctx, width, height, state) {
    const { levelLabel, hull, progress, elapsed, muted } = state;

    ctx.save();
    ctx.font = "600 13px ui-monospace, SFMono-Regular, Menlo, monospace";

    // Top-left panel: Level & Hull
    ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
    ctx.fillRect(14, 12, 230, 56);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
    ctx.strokeRect(14, 12, 230, 56);

    ctx.fillStyle = "#38bdf8";
    ctx.fillText(levelLabel, 26, 34);
    ctx.fillStyle = hull > 1 ? "#4ade80" : "#f87171";
    ctx.fillText(`HULL   ${"●".repeat(hull)}${"○".repeat(Math.max(0, 3 - hull))}`, 26, 56);

    // Top-right panel: Progress & Time
    ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
    ctx.fillRect(width - 234, 12, 220, 56);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
    ctx.strokeRect(width - 234, 12, 220, 56);

    ctx.fillStyle = "#e2e8f0";
    ctx.fillText(`ROUTE  ${Math.round(progress * 100)}%`, width - 220, 34);
    ctx.fillStyle = "#7dd3fc";
    ctx.fillText(`TIME   ${elapsed.toFixed(1)}s`, width - 220, 56);

    // Bottom compact hint bar
    ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
    ctx.fillRect(width / 2 - 230, height - 38, 460, 26);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.3)";
    ctx.strokeRect(width / 2 - 230, height - 38, 460, 26);

    ctx.fillStyle = "#7dd3fc";
    ctx.textAlign = "center";
    ctx.fillText(
      `MOVE: WASD/Arrows  |  FOLLOW CYAN ROUTE  |  P: PAUSE  |  ${muted ? "MUTED" : "M: MUTE"}`,
      width / 2,
      height - 20
    );
    ctx.restore();
  }
}
