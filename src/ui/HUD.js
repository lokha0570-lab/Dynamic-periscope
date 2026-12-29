export class HUD {
  render(ctx, width, height, state) {
    const {
      levelLabel,
      hull,
      torque = 0,
      overloaded = false,
      progress,
      elapsed,
      muted,
      level,
      player,
      visibility = 0,
      isExposed = false,
      objectives = [],
    } = state;

    ctx.save();
    ctx.font = "600 13px ui-monospace, SFMono-Regular, Menlo, monospace";

    // Top-left panel: Level, Hull & Torque Meter
    ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
    ctx.fillRect(14, 12, 230, 82);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
    ctx.strokeRect(14, 12, 230, 82);

    ctx.fillStyle = "#38bdf8";
    ctx.fillText(levelLabel, 26, 34);
    ctx.fillStyle = hull > 1 ? "#4ade80" : "#f87171";
    ctx.fillText(`HULL   ${"●".repeat(hull)}${"○".repeat(Math.max(0, 3 - hull))}`, 26, 54);

    // Responsive Torque / Pressure bar (high-contrast, taller for easy reading)
    const tw = 204;
    const th = 16;
    const tx = 26;
    const ty = 64;
    ctx.fillStyle = "rgba(15, 23, 42, 0.95)";
    ctx.fillRect(tx, ty, tw, th);
    ctx.fillStyle = overloaded ? "#ef4444" : torque >= 0.45 ? "#f59e0b" : "#0ea5e9";
    ctx.fillRect(tx + 1, ty + 1, (tw - 2) * Math.max(0, Math.min(1, torque)), th - 2);
    // Subtle quarter tick marks
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const mx = tx + (tw * i) / 4;
      ctx.beginPath();
      ctx.moveTo(mx, ty + 1);
      ctx.lineTo(mx, ty + th - 1);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(148, 163, 184, 0.6)";
    ctx.strokeRect(tx, ty, tw, th);
    ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(2, 6, 23, 0.85)";
    ctx.fillText(`TORQUE ${Math.round(torque * 100)}%${overloaded ? " • HIGH" : ""}`, tx + 7, ty + 12);
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(`TORQUE ${Math.round(torque * 100)}%${overloaded ? " • HIGH" : ""}`, tx + 6, ty + 11);
    ctx.font = "600 13px ui-monospace, SFMono-Regular, Menlo, monospace";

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

      // Sentry patrols
      if (level.sentries) {
        ctx.fillStyle = "#f87171";
        for (const s of level.sentries) {
          ctx.beginPath();
          ctx.arc(mx + s.x * sx, my + s.y * sy, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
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

    // Visibility meter bar (just below minimap, high-contrast with ticks)
    const vw = 260;
    const vh = 20;
    const vx = width / 2 - vw / 2;
    const vy = 60;
    ctx.fillStyle = "rgba(2, 6, 23, 0.88)";
    ctx.fillRect(vx, vy, vw, vh);
    const visColor = visibility >= 0.75 ? "#ef4444" : isExposed || visibility > 0.2 ? "#f59e0b" : "#22c55e";
    ctx.fillStyle = visColor;
    ctx.fillRect(vx + 2, vy + 2, (vw - 4) * Math.max(0, Math.min(1, visibility)), vh - 4);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const mx = vx + (vw * i) / 4;
      ctx.beginPath();
      ctx.moveTo(mx, vy + 2);
      ctx.lineTo(mx, vy + vh - 2);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(148, 163, 184, 0.65)";
    ctx.strokeRect(vx, vy, vw, vh);

    ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    const visState = visibility >= 0.75 ? "DETECTED!" : isExposed ? "EXPOSED" : visibility > 0.05 ? "HIDING" : "HIDDEN";
    const visLabel = `VISIBILITY ${Math.round(visibility * 100)}% • ${visState}`;
    ctx.fillStyle = "rgba(2, 6, 23, 0.85)";
    ctx.fillText(visLabel, width / 2 + 1, vy + 15);
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(visLabel, width / 2, vy + 14);

    // Compact mission objectives panel (top-right, under Route/Time)
    if (objectives.length > 0) {
      const ox = width - 234;
      const oy = 74;
      const ow = 220;
      const oh = 22 + objectives.length * 16;
      ctx.fillStyle = "rgba(2, 6, 23, 0.72)";
      ctx.fillRect(ox, oy, ow, oh);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
      ctx.strokeRect(ox, oy, ow, oh);

      ctx.textAlign = "left";
      ctx.fillStyle = "#7dd3fc";
      ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, monospace";
      const doneCount = objectives.filter((o) => o.done).length;
      ctx.fillText(`OBJECTIVES (${doneCount}/${objectives.length})`, ox + 10, oy + 14);

      objectives.forEach((obj, i) => {
        ctx.fillStyle = obj.done ? "#4ade80" : "#cbd5e1";
        ctx.fillText(`${obj.done ? "✓" : "○"} ${obj.label}`, ox + 10, oy + 30 + i * 16);
      });
    }

    ctx.restore();
  }
}
