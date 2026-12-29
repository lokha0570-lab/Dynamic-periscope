export class HUD {
  render(ctx, width, height, state) {
    const { levelLabel, hull, progress, elapsed, muted, level, player } = state;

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

    // Compact navigation minimap (top-center)
    if (level && player) {
      const mw = 260;
      const mh = 42;
      const mx = width / 2 - mw / 2;
      const my = 12;
      const sx = mw / level.width;
      const sy = mh / level.height;

      ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
      ctx.fillRect(mx, my, mw, mh);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
      ctx.strokeRect(mx, my, mw, mh);

      // Safe route line
      ctx.strokeStyle = "rgba(125, 211, 252, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      level.safeRoute.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(mx + pt.x * sx, my + pt.y * sy);
        else ctx.lineTo(mx + pt.x * sx, my + pt.y * sy);
      });
      ctx.stroke();

      // Turbines
      ctx.fillStyle = "#f59e0b";
      for (const t of level.turbines) {
        ctx.beginPath();
        ctx.arc(mx + t.x * sx, my + t.y * sy, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Exit airlock
      ctx.fillStyle = "#4ade80";
      ctx.fillRect(
        mx + level.exit.x * sx,
        my + level.exit.y * sy,
        Math.max(4, level.exit.width * sx),
        Math.max(6, level.exit.height * sy)
      );

      // Player marker
      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath();
      ctx.arc(mx + player.x * sx, my + player.y * sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
