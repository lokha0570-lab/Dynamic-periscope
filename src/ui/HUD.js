export class HUD {
  render(ctx, width, height, state) {
    const { score, ammo, maxAmmo, lives, timeLeft, bearing, zoom, muted, reloading } = state;

    ctx.save();
    ctx.font = "600 14px ui-monospace, SFMono-Regular, Menlo, monospace";

    // Top-left panel: Score & Lives
    ctx.fillStyle = "rgba(2, 6, 23, 0.65)";
    ctx.fillRect(16, 14, 190, 60);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    ctx.strokeRect(16, 14, 190, 60);

    ctx.fillStyle = "#38bdf8";
    ctx.fillText(`SCORE  ${String(score).padStart(5, "0")}`, 28, 38);
    ctx.fillStyle = lives > 1 ? "#4ade80" : "#f87171";
    ctx.fillText(`HULL   ${"●".repeat(lives)}${"○".repeat(Math.max(0, 3 - lives))}`, 28, 60);

    // Top-right panel: Time & Ammo
    ctx.fillStyle = "rgba(2, 6, 23, 0.65)";
    ctx.fillRect(width - 210, 14, 194, 60);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    ctx.strokeRect(width - 210, 14, 194, 60);

    ctx.fillStyle = timeLeft <= 10 ? "#f87171" : "#e2e8f0";
    ctx.fillText(`TIME   ${Math.max(0, Math.ceil(timeLeft))}s`, width - 198, 38);

    ctx.fillStyle = reloading ? "#fbbf24" : "#38bdf8";
    const ammoText = reloading
      ? "RELOADING..."
      : `TORP   ${"▮".repeat(ammo)}${"▯".repeat(Math.max(0, maxAmmo - ammo))}`;
    ctx.fillText(ammoText, width - 198, 60);

    // Bottom readout: Bearing, Zoom, Controls hint
    ctx.fillStyle = "rgba(2, 6, 23, 0.65)";
    ctx.fillRect(width / 2 - 220, height - 42, 440, 28);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.3)";
    ctx.strokeRect(width / 2 - 220, height - 42, 440, 28);

    ctx.fillStyle = "#7dd3fc";
    ctx.textAlign = "center";
    const deg = String(Math.round(bearing) % 360).padStart(3, "0");
    ctx.fillText(
      `BRG ${deg}°  |  ZOOM ${zoom.toFixed(1)}x  |  ${muted ? "MUTED" : "AUDIO ON"}  |  P: PAUSE  M: MUTE`,
      width / 2,
      height - 23
    );

    ctx.restore();
  }
}
