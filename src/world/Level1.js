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
      { x: 890, y: 175, radius: 70, speed: 2.0, angle: 0, label: "T-01" },
      { x: 1120, y: 550, radius: 74, speed: -1.8, angle: 1.1, label: "T-02" },
      { x: 1690, y: 475, radius: 78, speed: 2.2, angle: 0.5, label: "T-03" },
    ];

    // Water current vents (non-lethal flow hazards that push the craft)
    this.currents = [
      { x: 520, y: 200, w: 90, h: 190, fx: 0, fy: 90, label: "FLOW" },
      { x: 1410, y: 260, w: 120, h: 160, fx: -75, fy: 0, label: "FLOW" },
      { x: 1840, y: 110, w: 90, h: 210, fx: 0, fy: 95, label: "FLOW" },
    ];

    // Painted facility landmarks for instant spatial orientation
    this.landmarks = [
      { x: 190, y: 120, title: "SEC-01", sub: "INTAKE GATE" },
      { x: 960, y: 112, title: "SEC-02", sub: "TURBINE HALL" },
      { x: 1480, y: 112, title: "SEC-03", sub: "CONDUIT PASS" },
      { x: 2070, y: 120, title: "SEC-04", sub: "AIRLOCK APPROACH" },
    ];

    // Interactive Electrical Power Routing Circuit Puzzle (SEC-01 -> SEC-02)
    this.circuit = {
      solved: false,
      interactRadius: 58,
      gen: { x: 395, y: 395 },
      relay: { x: 645, y: 395 },
      nodes: [
        { id: "N1", x: 455, y: 395, on: true, near: false },
        { id: "N2", x: 520, y: 395, on: false, near: false },
        { id: "N3", x: 585, y: 395, on: false, near: false },
      ],
    };

    // Predictable Sentry Patrol Drones (clear dashed path + forward vision cone)
    this.sentries = [
      {
        x1: 1000, y1: 210,
        x2: 1210, y2: 210,
        x: 1000, y: 210,
        speed: 78,
        dir: 1,
        facing: 1,
        range: 175,
        halfAngle: 0.34,
        detected: false,
      },
      {
        x1: 1470, y1: 585,
        x2: 1780, y2: 585,
        x: 1780, y: 585,
        speed: 88,
        dir: -1,
        facing: -1,
        range: 185,
        halfAngle: 0.32,
        detected: false,
      },
    ];

    // Rotating Spotlight Hazards (sweeping visibility cones)
    this.sweepingLights = [
      {
        x: 740,
        y: 66,
        range: 325,
        halfAngle: 0.2,
        baseAngle: Math.PI / 2,
        swing: 0.62,
        speed: 0.85,
        phase: 0,
        angle: Math.PI / 2,
        detected: false,
      },
      {
        x: 1690,
        y: 66,
        range: 340,
        halfAngle: 0.19,
        baseAngle: Math.PI / 2,
        swing: 0.68,
        speed: 0.78,
        phase: 1.8,
        angle: Math.PI / 2,
        detected: false,
      },
    ];

    // Interactive Prism / Periscope Spotlight Mechanism (SEC-03)
    this.spotlight = {
      sourceX: 1290,
      sourceY: 420,
      prismX: 1520,
      prismY: 420,
      prismRadius: 34,
      interactRadius: 96,
      // Beam direction angle (radians): 0 = right, -PI/2 = up, PI/2 = down
      beamAngle: 0,
      targetX: 1520,
      targetY: 165,
      sensorRadius: 26,
      activated: false,
      engaged: false,
      beamEndX: 1760,
      beamEndY: 420,
    };

    // Interactive Flywheel Assembly linked to the Approach Sluice Gate
    this.flywheel = {
      x: 1845,
      y: 355,
      radius: 42,
      interactRadius: 92,
      angle: 0,
      angularVel: 0, // rad/s
      maxAngularVel: 9.0,
      openThreshold: 2.2,
      engaged: false,
    };
    this.sluiceGate = {
      x: 1986,
      y: 238,
      w: 32,
      closedH: 247,
      h: 247,
      openProgress: 0, // 0 = closed, 1 = open
    };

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

  update(dt, player = null, spinPressed = false, prismDir = 0, toggleCircuit = false) {
    for (const t of this.turbines) {
      t.angle += t.speed * dt;
    }

    // Update interactive electrical circuit puzzle
    if (this.circuit) {
      const wasSolved = this.circuit.solved;
      let allOn = true;
      for (const node of this.circuit.nodes) {
        node.near = Boolean(player && Math.hypot(player.x - node.x, player.y - node.y) <= this.circuit.interactRadius);
        if (node.near && toggleCircuit) {
          node.on = !node.on;
        }
        if (!node.on) allOn = false;
      }
      this.circuit.solved = allOn;
      if (allOn && !wasSolved) {
        this.circuit.pulse = 1.0; // trigger activation shockwave
      }
      if (this.circuit.pulse > 0) {
        this.circuit.pulse = Math.max(0, this.circuit.pulse - dt * 1.4);
      }
    }

    // Update rotating spotlight hazards & compute consistent visibility (0..1)
    let spottedHit = false;
    let inAnyBeam = false;
    for (const sl of this.sweepingLights) {
      sl.phase += dt * sl.speed;
      // Smooth eased pendulum sweep with gentle dwell at ends for readable timing
      const s = Math.sin(sl.phase);
      const eased = Math.sign(s) * Math.pow(Math.abs(s), 0.85);
      sl.angle = sl.baseAngle + eased * sl.swing;
      sl.detected = false;

      if (player) {
        const dx = player.x - sl.x;
        const dy = player.y - sl.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= sl.range) {
          const toPlayer = Math.atan2(dy, dx);
          let diff = toPlayer - sl.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          if (Math.abs(diff) <= sl.halfAngle) {
            sl.detected = true;
            inAnyBeam = true;
          }
        }
      }
    }

    // Update predictable sentry patrols & check forward vision cone
    for (const s of this.sentries) {
      const targetX = s.dir > 0 ? s.x2 : s.x1;
      const targetY = s.dir > 0 ? s.y2 : s.y1;
      const pdx = targetX - s.x;
      const pdy = targetY - s.y;
      const pdist = Math.hypot(pdx, pdy);
      if (pdist <= s.speed * dt) {
        s.x = targetX;
        s.y = targetY;
        s.dir *= -1;
      } else {
        s.x += (pdx / pdist) * s.speed * dt;
        s.y += (pdy / pdist) * s.speed * dt;
      }
      s.facing = s.dir;
      s.detected = false;

      if (player) {
        const dx = player.x - s.x;
        const dy = player.y - s.y;
        const dist = Math.hypot(dx, dy);
        const coneAngle = s.facing > 0 ? 0 : Math.PI;
        if (dist <= s.range) {
          const toPlayer = Math.atan2(dy, dx);
          let diff = toPlayer - coneAngle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          if (Math.abs(diff) <= s.halfAngle) {
            s.detected = true;
            inAnyBeam = true;
          }
        }
      }
    }

    if (typeof this.visibility !== "number") this.visibility = 0;
    if (inAnyBeam) {
      this.visibility = Math.min(1, this.visibility + 1.05 * dt);
      if (this.visibility >= 1 && player && player.invulnTimer <= 0) {
        player.hull = Math.max(0, player.hull - 1);
        player.invulnTimer = 1.6;
        this.visibility = 0.25;
        spottedHit = true;
      }
    } else {
      this.visibility = Math.max(0, this.visibility - 1.0 * dt);
    }
    this.isExposed = inAnyBeam;

    // Interactive Prism / Periscope spotlight redirection
    const sp = this.spotlight;
    sp.engaged = false;
    if (player) {
      const dist = Math.hypot(player.x - sp.prismX, player.y - sp.prismY);
      sp.engaged = dist <= sp.interactRadius;
      if (sp.engaged && prismDir !== 0) {
        sp.beamAngle += prismDir * 1.9 * dt;
      }
    }
    const maxLen = 420;
    const dx = Math.cos(sp.beamAngle);
    const dy = Math.sin(sp.beamAngle);
    sp.beamEndX = sp.prismX + dx * maxLen;
    sp.beamEndY = sp.prismY + dy * maxLen;

    // Check if redirected beam intersects the optical sensor
    const sx = sp.targetX - sp.prismX;
    const sy = sp.targetY - sp.prismY;
    const proj = sx * dx + sy * dy;
    if (proj > 0 && proj <= maxLen) {
      const closestX = sp.prismX + dx * proj;
      const closestY = sp.prismY + dy * proj;
      const perpDist = Math.hypot(sp.targetX - closestX, sp.targetY - closestY);
      sp.activated = perpDist <= sp.sensorRadius;
      if (sp.activated) {
        sp.beamEndX = sp.targetX;
        sp.beamEndY = sp.targetY;
      }
    } else {
      sp.activated = false;
    }

    // Interactive flywheel physics
    const fw = this.flywheel;
    fw.engaged = false;
    if (player) {
      const dist = Math.hypot(player.x - fw.x, player.y - fw.y);
      fw.engaged = dist <= fw.interactRadius;
      if (fw.engaged && spinPressed) {
        fw.angularVel = Math.min(fw.maxAngularVel, fw.angularVel + 12.5 * dt);
      }
    }
    // Natural rotational damping (gentle coast-down so gate stays open long enough to pass)
    fw.angularVel = Math.max(0, fw.angularVel - 0.45 * dt);
    fw.angle += fw.angularVel * dt;

    // Drive sluice gate from flywheel rotation
    const sg = this.sluiceGate;
    const targetOpen = fw.angularVel >= fw.openThreshold ? 1 : Math.min(0.15, fw.angularVel / fw.openThreshold * 0.15);
    sg.openProgress += (targetOpen - sg.openProgress) * Math.min(1, dt * (targetOpen > sg.openProgress ? 2.8 : 0.9));
    sg.h = Math.max(0, sg.closedH * (1 - sg.openProgress));

    return spottedHit;
  }

  /** Returns solid obstacles including the sluice gate when closed. */
  getSolidObstacles() {
    if (this.sluiceGate.h > 8) {
      return [...this.obstacles, { x: this.sluiceGate.x, y: this.sluiceGate.y, w: this.sluiceGate.w, h: this.sluiceGate.h }];
    }
    return this.obstacles;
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

    // 3.7. Rotating sweeping spotlight hazards
    this._renderSweepingLights(ctx, startX, endX);

    // 3.8. Predictable sentry patrol drones
    this._renderSentries(ctx, startX, endX);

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

    // 6.5. Interactive Circuit Puzzle, Prism Spotlight, Flywheel Assembly & linked Sluice Gate
    this._renderCircuitPuzzle(ctx, time);
    this._renderPrismSpotlight(ctx, time);
    this._renderFlywheel(ctx, time);
    this._renderSluiceGate(ctx);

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

  _renderSentries(ctx, startX, endX) {
    ctx.save();
    for (const s of this.sentries) {
      if (Math.max(s.x1, s.x2) + s.range < startX || Math.min(s.x1, s.x2) - s.range > endX) continue;

      // Dashed patrol track line
      ctx.strokeStyle = "rgba(148, 163, 184, 0.3)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Forward vision cone
      const coneAngle = s.facing > 0 ? 0 : Math.PI;
      const a1 = coneAngle - s.halfAngle;
      const a2 = coneAngle + s.halfAngle;
      ctx.fillStyle = s.detected ? "rgba(248, 113, 113, 0.35)" : "rgba(251, 191, 36, 0.18)";
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.arc(s.x, s.y, s.range, a1, a2);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = s.detected ? "rgba(248, 113, 113, 0.75)" : "rgba(251, 191, 36, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + Math.cos(a1) * s.range, s.y + Math.sin(a1) * s.range);
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + Math.cos(a2) * s.range, s.y + Math.sin(a2) * s.range);
      ctx.stroke();

      // Sentry drone body
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = s.detected ? "#f87171" : "#fbbf24";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Directional scanner eye
      ctx.fillStyle = s.detected ? "#ef4444" : "#fbbf24";
      ctx.beginPath();
      ctx.arc(s.facing * 7, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  _renderSweepingLights(ctx, startX, endX) {
    ctx.save();
    for (const sl of this.sweepingLights) {
      if (sl.x + sl.range < startX || sl.x - sl.range > endX) continue;

      // Dashed sweep arc showing readable direction & timing range
      ctx.strokeStyle = "rgba(251, 191, 36, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, sl.range, sl.baseAngle - sl.swing, sl.baseAngle + sl.swing);
      ctx.stroke();
      ctx.setLineDash([]);

      // Sweeping light cone
      const a1 = sl.angle - sl.halfAngle;
      const a2 = sl.angle + sl.halfAngle;
      const grad = ctx.createRadialGradient(sl.x, sl.y, 10, sl.x, sl.y, sl.range);
      if (sl.detected) {
        grad.addColorStop(0, "rgba(248, 113, 113, 0.55)");
        grad.addColorStop(1, "rgba(248, 113, 113, 0.05)");
      } else {
        grad.addColorStop(0, "rgba(253, 224, 71, 0.36)");
        grad.addColorStop(1, "rgba(253, 224, 71, 0.02)");
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(sl.x, sl.y);
      ctx.arc(sl.x, sl.y, sl.range, a1, a2);
      ctx.closePath();
      ctx.fill();

      // Crisp edge lines for readability
      ctx.strokeStyle = sl.detected ? "rgba(248, 113, 113, 0.7)" : "rgba(253, 224, 71, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sl.x, sl.y);
      ctx.lineTo(sl.x + Math.cos(a1) * sl.range, sl.y + Math.sin(a1) * sl.range);
      ctx.moveTo(sl.x, sl.y);
      ctx.lineTo(sl.x + Math.cos(a2) * sl.range, sl.y + Math.sin(a2) * sl.range);
      ctx.stroke();

      // Ceiling turret housing
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(sl.x, sl.y - 6, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = sl.detected ? "#f87171" : "#fbbf24";
      ctx.beginPath();
      ctx.arc(sl.x, sl.y, 7, 0, Math.PI * 2);
      ctx.fill();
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

  _renderCircuitPuzzle(ctx, time) {
    const c = this.circuit;
    if (!c) return;
    ctx.save();

    // Power conduits linking GEN -> N1 -> N2 -> N3 -> RELAY
    const pts = [c.gen, ...c.nodes, c.relay];
    let powerActive = true;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      if (i > 0 && !c.nodes[i - 1].on) powerActive = false;

      ctx.strokeStyle = powerActive ? "#4ade80" : "rgba(100, 116, 139, 0.55)";
      ctx.lineWidth = powerActive ? 5 : 3;
      if (powerActive) {
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -time * 48;
      }
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Generator box
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(c.gen.x - 14, c.gen.y - 16, 28, 32);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.strokeRect(c.gen.x - 14, c.gen.y - 16, 28, 32);
    ctx.fillStyle = "#7dd3fc";
    ctx.font = "700 9px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.fillText("GEN", c.gen.x, c.gen.y + 3);

    // Relay box (glows brightly when energized)
    if (c.solved) {
      ctx.fillStyle = "rgba(74, 222, 128, 0.22)";
      ctx.beginPath();
      ctx.arc(c.relay.x, c.relay.y, 26 + Math.sin(time * 5) * 4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (c.pulse > 0) {
      const r = 20 + (1 - c.pulse) * 90;
      ctx.strokeStyle = `rgba(74, 222, 128, ${c.pulse.toFixed(2)})`;
      ctx.lineWidth = 4 * c.pulse;
      ctx.beginPath();
      ctx.arc(c.relay.x, c.relay.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(c.relay.x - 16, c.relay.y - 16, 32, 32);
    ctx.strokeStyle = c.solved ? "#4ade80" : "#f59e0b";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(c.relay.x - 16, c.relay.y - 16, 32, 32);
    ctx.fillStyle = c.solved ? "#86efac" : "#fbbf24";
    ctx.fillText(c.solved ? "LIVE" : "OUT", c.relay.x, c.relay.y + 3);

    // Interactive switch nodes
    for (const node of c.nodes) {
      if (node.near) {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.6)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 24, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(node.x, node.y, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = node.on ? "#4ade80" : "#f59e0b";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Breaker bar (horizontal = ON, vertical = OFF)
      ctx.strokeStyle = node.on ? "#86efac" : "#fbbf24";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      if (node.on) {
        ctx.moveTo(node.x - 9, node.y);
        ctx.lineTo(node.x + 9, node.y);
      } else {
        ctx.moveTo(node.x, node.y - 9);
        ctx.lineTo(node.x, node.y + 9);
      }
      ctx.stroke();

      if (node.near) {
        ctx.fillStyle = "#38bdf8";
        ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.fillText("F: SWITCH", node.x, node.y - 28);
      }
    }

    ctx.fillStyle = c.solved ? "#4ade80" : "#fbbf24";
    ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(
      c.solved ? "CIRCUIT COMPLETE" : "POWER CIRCUIT: ALIGN ALL SWITCHES",
      c.nodes[1].x,
      c.nodes[1].y + 34
    );
    ctx.restore();
  }

  _renderPrismSpotlight(ctx, time) {
    const sp = this.spotlight;
    ctx.save();

    // Incoming spotlight beam from source to prism
    ctx.strokeStyle = "rgba(253, 224, 71, 0.25)";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(sp.sourceX, sp.sourceY);
    ctx.lineTo(sp.prismX, sp.prismY);
    ctx.stroke();

    ctx.strokeStyle = "rgba(254, 240, 138, 0.85)";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Redirected beam from prism
    ctx.strokeStyle = sp.activated ? "rgba(74, 222, 128, 0.28)" : "rgba(253, 224, 71, 0.22)";
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(sp.prismX, sp.prismY);
    ctx.lineTo(sp.beamEndX, sp.beamEndY);
    ctx.stroke();

    ctx.strokeStyle = sp.activated ? "#4ade80" : "#fef08a";
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Spotlight emitter housing
    ctx.fillStyle = "#334155";
    ctx.fillRect(sp.sourceX - 10, sp.sourceY - 14, 20, 28);
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(sp.sourceX + 10, sp.sourceY, 6, 0, Math.PI * 2);
    ctx.fill();

    // Optical sensor target
    const pulse = 0.65 + 0.35 * Math.sin(time * 4);
    ctx.fillStyle = sp.activated
      ? `rgba(74, 222, 128, ${(0.35 * pulse).toFixed(2)})`
      : "rgba(148, 163, 184, 0.16)";
    ctx.beginPath();
    ctx.arc(sp.targetX, sp.targetY, sp.sensorRadius + 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = sp.activated ? "#4ade80" : "#94a3b8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sp.targetX, sp.targetY, sp.sensorRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = sp.activated ? "#86efac" : "#cbd5e1";
    ctx.font = "700 11px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.fillText(sp.activated ? "SENSOR LOCKED" : "OPTICAL SENSOR", sp.targetX, sp.targetY - sp.sensorRadius - 10);

    // Prism interaction ring
    if (sp.engaged) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sp.prismX, sp.prismY, sp.interactRadius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Rotatable crystal prism
    ctx.translate(sp.prismX, sp.prismY);
    ctx.save();
    ctx.rotate(sp.beamAngle);
    ctx.fillStyle = sp.activated ? "rgba(74, 222, 128, 0.45)" : "rgba(186, 230, 253, 0.45)";
    ctx.strokeStyle = sp.activated ? "#86efac" : "#7dd3fc";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(-16, -20);
    ctx.lineTo(-16, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = "center";
    ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, monospace";
    if (sp.activated) {
      ctx.fillStyle = "#4ade80";
      ctx.fillText("BEAM ALIGNED", 0, -sp.prismRadius - 12);
    } else if (sp.engaged) {
      ctx.fillStyle = "#38bdf8";
      ctx.fillText("HOLD Q / E: AIM PRISM", 0, -sp.prismRadius - 12);
    } else {
      ctx.fillStyle = "#7dd3fc";
      ctx.fillText("PRISM", 0, -sp.prismRadius - 12);
    }

    ctx.restore();
  }

  _renderFlywheel(ctx, time) {
    const fw = this.flywheel;
    const sg = this.sluiceGate;
    const charge = Math.min(1, fw.angularVel / fw.openThreshold);

    ctx.save();
    // Power conduit line linking flywheel to sluice gate
    ctx.strokeStyle = charge >= 1 ? "#4ade80" : "rgba(245, 158, 11, 0.55)";
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = charge >= 1 ? -time * 55 : 0;
    ctx.beginPath();
    ctx.moveTo(fw.x, fw.y);
    ctx.lineTo(sg.x + sg.w / 2, fw.y);
    ctx.lineTo(sg.x + sg.w / 2, sg.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Interaction aura when player is nearby
    if (fw.engaged) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(fw.x, fw.y, fw.interactRadius, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(fw.x, fw.y);

    // Outer frame
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(0, 0, fw.radius + 6, 0, Math.PI * 2);
    ctx.fill();

    // Charge ring
    ctx.strokeStyle = charge >= 1 ? "#4ade80" : "#f59e0b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, fw.radius + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * charge);
    ctx.stroke();

    // Rotating flywheel spokes, rim & speed motion streaks
    ctx.save();
    ctx.rotate(fw.angle);
    if (fw.angularVel > 1.2) {
      const blurAlpha = Math.min(0.45, fw.angularVel / fw.maxAngularVel * 0.45);
      ctx.strokeStyle = charge >= 1 ? `rgba(134, 239, 172, ${blurAlpha.toFixed(2)})` : `rgba(251, 191, 36, ${blurAlpha.toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, fw.radius - 13, 0, Math.PI * 1.4);
      ctx.stroke();
    }
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, fw.radius - 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = charge >= 1 ? "#86efac" : "#cbd5e1";
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(-fw.radius + 8, 0);
      ctx.lineTo(fw.radius - 8, 0);
      ctx.stroke();
    }
    ctx.restore();

    // Center hub
    ctx.fillStyle = charge >= 1 ? "#22c55e" : "#f59e0b";
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    // Prompt / status label
    ctx.textAlign = "center";
    ctx.font = "700 12px ui-monospace, SFMono-Regular, Menlo, monospace";
    if (charge >= 1) {
      ctx.fillStyle = "#4ade80";
      ctx.fillText("GATE OPEN", 0, -fw.radius - 14);
    } else if (fw.engaged) {
      ctx.fillStyle = "#38bdf8";
      ctx.fillText("HOLD E / SPACE: SPIN", 0, -fw.radius - 14);
    } else {
      ctx.fillStyle = "#fbbf24";
      ctx.fillText("FLYWHEEL", 0, -fw.radius - 14);
    }
    ctx.restore();
  }

  _renderSluiceGate(ctx) {
    const sg = this.sluiceGate;
    if (sg.h <= 2) return;
    ctx.save();
    ctx.fillStyle = "#334155";
    ctx.fillRect(sg.x, sg.y, sg.w, sg.h);

    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(sg.x, sg.y, sg.w, sg.h);

    // Hazard diagonal bars
    ctx.fillStyle = "rgba(245, 158, 11, 0.45)";
    for (let y = sg.y + 12; y < sg.y + sg.h - 10; y += 26) {
      ctx.fillRect(sg.x + 3, y, sg.w - 6, 8);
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
