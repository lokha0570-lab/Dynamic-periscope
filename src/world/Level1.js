/**
 * Level 1: Underwater Hydroelectric Facility
 * World coordinates: 2400 x 720
 * Playable corridor is clearly bounded by reinforced concrete walls,
 * with glowing cyan/amber route beacons marking the safe path past the turbine bays.
 */
export class Level1 {
  constructor() {
    this.width = 2400;
    this.height = 720;
    this.wallThickness = 48;

    this.spawn = { x: 140, y: 360 };
    this.exit = { x: 2230, y: 310, width: 96, height: 140 };

    // Solid rectangular obstacles (pillars, bulkheads, pipes, concrete shelves)
    this.obstacles = [
      // Entry baffle walls (guides player onto the safe center route)
      { x: 320, y: 48, w: 70, h: 210, kind: "concrete" },
      { x: 320, y: 460, w: 70, h: 212, kind: "concrete" },

      // Lower intake shelf before Turbine Bay 1
      { x: 560, y: 500, w: 220, h: 172, kind: "concrete" },
      // Overhead pipe crossing
      { x: 640, y: 48, w: 120, h: 165, kind: "pipe" },

      // Central bulkhead separating upper/lower channels near Turbine 1
      { x: 960, y: 310, w: 160, h: 86, kind: "concrete" },

      // Pipe rack obstacle before Turbine Bay 2
      { x: 1290, y: 48, w: 80, h: 290, kind: "pipe" },
      { x: 1290, y: 540, w: 80, h: 132, kind: "concrete" },

      // Turbine Bay 2 protective divider
      { x: 1580, y: 240, w: 210, h: 64, kind: "concrete" },

      // Final approach gate pillars
      { x: 1960, y: 48, w: 84, h: 190, kind: "concrete" },
      { x: 1960, y: 485, w: 84, h: 187, kind: "concrete" },
    ];

    // Animated hydroelectric turbines (hazard zones with rotating blades)
    this.turbines = [
      { x: 890, y: 175, radius: 74, speed: 2.4, angle: 0, label: "T-01" },
      { x: 1120, y: 545, radius: 80, speed: -2.1, angle: 1.1, label: "T-02" },
      { x: 1690, y: 470, radius: 86, speed: 2.7, angle: 0.5, label: "T-03" },
    ];

    // Water current vents (non-lethal flow hazards that push the craft)
    this.currents = [
      { x: 520, y: 200, w: 90, h: 190, fx: 0, fy: 115, label: "FLOW" },
      { x: 1410, y: 260, w: 120, h: 160, fx: -95, fy: 0, label: "FLOW" },
      { x: 1840, y: 110, w: 90, h: 210, fx: 0, fy: 125, label: "FLOW" },
    ];

    // Painted facility landmarks for instant spatial orientation
    this.landmarks = [
      { x: 190, y: 120, title: "SEC-01", sub: "INTAKE GATE" },
      { x: 960, y: 112, title: "SEC-02", sub: "TURBINE HALL" },
      { x: 1480, y: 112, title: "SEC-03", sub: "CONDUIT PASS" },
      { x: 2070, y: 120, title: "SEC-04", sub: "AIRLOCK APPROACH" },
    ];

    // Readable safe route waypoints (lit guide line + pulsing beacons)
    this.safeRoute = [
      { x: 140, y: 360 },
      { x: 355, y: 360 },
      { x: 560, y: 325 },
      { x: 840, y: 295 },
      { x: 1160, y: 390 },
      { x: 1450, y: 430 },
      { x: 1690, y: 165 },
      { x: 1995, y: 360 },
      { x: 2230, y: 380 },
    ];

    // Background structural ribs for depth & parallax feel
    this.bgPillars = [];
    for (let x = 120; x < this.width; x += 220) {
      this.bgPillars.push({ x, w: 54 });
    }
  }

  update(dt) {
    for (const t of this.turbines) {
      t.angle += t.speed * dt;
    }
  }

  getBounds() {
    return {
      left: this.wallThickness,
      right: this.width - this.wallThickness,
      top: this.wallThickness,
      bottom: this.height - this.wallThickness,
    };
  }

  render(ctx, cameraX, viewWidth, viewHeight, time) {
    const startX = Math.max(0, cameraX - 120);
    const endX = Math.min(this.width, cameraX + viewWidth + 120);

    // 1. Deep underwater facility backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, viewHeight);
    bgGrad.addColorStop(0, "#062032");
    bgGrad.addColorStop(0.5, "#0b3149");
    bgGrad.addColorStop(1, "#041522");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(cameraX, 0, viewWidth, this.height);

    // 2. Background structural ribs
    ctx.fillStyle = "rgba(3, 18, 29, 0.55)";
    for (const p of this.bgPillars) {
      if (p.x + p.w < startX || p.x > endX) continue;
      ctx.fillRect(p.x, 0, p.w, this.height);
      // Subtle seam highlight
      ctx.fillStyle = "rgba(56, 189, 248, 0.06)";
      ctx.fillRect(p.x + p.w - 4, 0, 4, this.height);
      ctx.fillStyle = "rgba(3, 18, 29, 0.55)";
    }

    // 2.5. Painted facility landmarks
    this._renderLandmarks(ctx, startX, endX);

    // 3. Readable safe route (dashed illuminated corridor + guide beacons)
    this._renderSafeRoute(ctx, time);

    // 3.5. Water current vents (flow hazards)
    this._renderCurrents(ctx, startX, endX, time);

    // 4. Hydroelectric turbine bays
    for (const t of this.turbines) {
      if (t.x + t.radius < startX - 60 || t.x - t.radius > endX + 60) continue;
      this._renderTurbine(ctx, t, time);
    }

    // 5. Playable boundaries (ceiling, floor, left & right containment walls)
    this._renderBoundaries(ctx);

    // 6. Concrete obstacles & pipes
    for (const obs of this.obstacles) {
      if (obs.x + obs.w < startX || obs.x > endX) continue;
      this._renderObstacle(ctx, obs);
    }

    // 7. Exit airlock beacon
    this._renderExit(ctx, time);
  }

  _renderLandmarks(ctx, startX, endX) {
    ctx.save();
    for (const lm of this.landmarks) {
      if (lm.x < startX - 180 || lm.x > endX + 180) continue;
      ctx.fillStyle = "rgba(125, 211, 252, 0.22)";
      ctx.font = "800 32px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "left";
      ctx.fillText(lm.title, lm.x, lm.y);

      ctx.fillStyle = "rgba(148, 163, 184, 0.36)";
      ctx.font = "600 13px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(lm.sub, lm.x, lm.y + 18);
    }
    ctx.restore();
  }

  _renderCurrents(ctx, startX, endX, time) {
    ctx.save();
    for (const c of this.currents) {
      if (c.x + c.w < startX || c.x > endX) continue;
      ctx.fillStyle = "rgba(56, 189, 248, 0.08)";
      ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
      ctx.setLineDash([6, 6]);
      ctx.strokeRect(c.x, c.y, c.w, c.h);
      ctx.setLineDash([]);

      // Animated directional flow streaks
      ctx.strokeStyle = "rgba(186, 230, 253, 0.45)";
      ctx.lineWidth = 2;
      const vertical = Math.abs(c.fy) > Math.abs(c.fx);
      const count = 4;
      for (let i = 0; i < count; i++) {
        const offset = ((time * 90 + i * 42) % (vertical ? c.h : c.w));
        if (vertical) {
          const x = c.x + ((i + 0.5) * c.w) / count;
          const y = c.fy > 0 ? c.y + offset : c.y + c.h - offset;
          ctx.beginPath();
          ctx.moveTo(x - 6, y - 6);
          ctx.lineTo(x, y + 4);
          ctx.lineTo(x + 6, y - 6);
          ctx.stroke();
        } else {
          const y = c.y + ((i + 0.5) * c.h) / count;
          const x = c.fx > 0 ? c.x + offset : c.x + c.w - offset;
          ctx.beginPath();
          ctx.moveTo(x + 6, y - 6);
          ctx.lineTo(x - 4, y);
          ctx.lineTo(x + 6, y + 6);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  _renderSafeRoute(ctx, time) {
    ctx.save();
    // Soft glowing safe corridor guide line
    ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
    ctx.lineWidth = 10;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    this.safeRoute.forEach((pt, i) => {
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();

    // Crisp animated flow dashes
    ctx.strokeStyle = "rgba(125, 211, 252, 0.65)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 16]);
    ctx.lineDashOffset = -time * 42;
    ctx.stroke();
    ctx.setLineDash([]);

    // Route beacons at waypoints
    for (let i = 1; i < this.safeRoute.length - 1; i++) {
      const pt = this.safeRoute[i];
      const pulse = 0.55 + 0.45 * Math.sin(time * 3 + i * 0.9);
      ctx.fillStyle = `rgba(56, 189, 248, ${(0.22 * pulse).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#7dd3fc";
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderTurbine(ctx, t, time) {
    ctx.save();
    ctx.translate(t.x, t.y);

    // Outer hazard glow
    const glow = 0.14 + 0.08 * Math.sin(time * 6);
    ctx.fillStyle = `rgba(245, 158, 11, ${glow.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(0, 0, t.radius + 14, 0, Math.PI * 2);
    ctx.fill();

    // Housing ring
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(0, 0, t.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, t.radius - 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Inner intake pit
    ctx.fillStyle = "#020617";
    ctx.beginPath();
    ctx.arc(0, 0, t.radius - 10, 0, Math.PI * 2);
    ctx.fill();

    // Spinning blades
    ctx.save();
    ctx.rotate(t.angle);
    ctx.fillStyle = "#64748b";
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(t.radius - 14, -14);
      ctx.lineTo(t.radius - 14, 8);
      ctx.lineTo(0, 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Center hub
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    // Label
    ctx.fillStyle = "#fbbf24";
    ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.fillText(t.label, 0, -t.radius - 8);

    ctx.restore();
  }

  _renderBoundaries(ctx) {
    const wt = this.wallThickness;
    ctx.save();

    // Solid concrete containment walls
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, this.width, wt); // ceiling
    ctx.fillRect(0, this.height - wt, this.width, wt); // floor
    ctx.fillRect(0, 0, wt, this.height); // left wall
    ctx.fillRect(this.width - wt, 0, wt, this.height); // right wall

    // Hazard stripe trim along inner edges for unmistakable readability
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 3;
    ctx.strokeRect(wt, wt, this.width - wt * 2, this.height - wt * 2);

    ctx.fillStyle = "rgba(245, 158, 11, 0.35)";
    for (let x = wt; x < this.width - wt; x += 48) {
      ctx.fillRect(x, wt - 8, 22, 6);
      ctx.fillRect(x, this.height - wt + 2, 22, 6);
    }

    ctx.restore();
  }

  _renderObstacle(ctx, obs) {
    ctx.save();
    if (obs.kind === "pipe") {
      const grad = ctx.createLinearGradient(obs.x, 0, obs.x + obs.w, 0);
      grad.addColorStop(0, "#1e293b");
      grad.addColorStop(0.45, "#475569");
      grad.addColorStop(1, "#0f172a");
      ctx.fillStyle = grad;
      ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

      // Pipe flanges
      ctx.fillStyle = "#334155";
      for (let y = obs.y + 36; y < obs.y + obs.h - 16; y += 64) {
        ctx.fillRect(obs.x - 4, y, obs.w + 8, 10);
      }
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 2;
      ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);
    } else {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

      // Concrete edge highlight for clear silhouette
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 2;
      ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);

      // Subtle caution corner bar
      ctx.fillStyle = "rgba(245, 158, 11, 0.55)";
      ctx.fillRect(obs.x, obs.y, obs.w, 5);
      ctx.fillRect(obs.x, obs.y + obs.h - 5, obs.w, 5);
    }
    ctx.restore();
  }

  _renderExit(ctx, time) {
    const e = this.exit;
    const pulse = 0.6 + 0.4 * Math.sin(time * 4);
    ctx.save();

    // Glowing exit airlock field
    ctx.fillStyle = `rgba(34, 197, 94, ${(0.22 * pulse).toFixed(2)})`;
    ctx.fillRect(e.x, e.y, e.width, e.height);

    ctx.strokeStyle = "#4ade80";
    ctx.lineWidth = 3;
    ctx.strokeRect(e.x, e.y, e.width, e.height);

    ctx.fillStyle = "#86efac";
    ctx.font = "700 13px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.fillText("EXIT", e.x + e.width / 2, e.y + e.height / 2 - 4);
    ctx.fillText("AIRLOCK", e.x + e.width / 2, e.y + e.height / 2 + 14);
    ctx.restore();
  }
}
