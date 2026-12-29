import { Level1 } from "./Level1.js";

/**
 * Level 2: Deep Reservoir (Split Lanes)
 * Two clearly readable parallel routes separated by a central containment bulkhead:
 * - Upper Lane (LANE A): Faster turbine & spotlight timing corridor.
 * - Lower Lane (LANE B): Conduit bypass with sentry patrols & flow vents.
 */
export class Level2 extends Level1 {
  constructor() {
    super();
    this.width = 2500;
    this.height = 720;
    this.wallThickness = 48;

    this.spawn = { x: 130, y: 360 };
    this.exit = { x: 2330, y: 290, width: 96, height: 140 };

    // Solid central bulkhead creating two distinct split lanes
    this.obstacles = [
      // Split divider bulkhead (separates Upper Lane A and Lower Lane B)
      { x: 460, y: 325, w: 1280, h: 70, kind: "concrete" },

      // Upper lane baffle pillars
      { x: 820, y: 48, w: 72, h: 125, kind: "pipe" },
      { x: 1340, y: 175, w: 72, h: 150, kind: "concrete" },

      // Lower lane concrete shelves
      { x: 760, y: 560, w: 160, h: 112, kind: "concrete" },
      { x: 1420, y: 395, w: 80, h: 145, kind: "pipe" },

      // Final merge gate framing
      { x: 2040, y: 48, w: 84, h: 190, kind: "concrete" },
      { x: 2040, y: 485, w: 84, h: 187, kind: "concrete" },
    ];

    // Turbines guarding Upper Lane A and Merge Zone
    this.turbines = [
      { x: 1090, y: 155, radius: 68, speed: 2.3, angle: 0, label: "T-A1" },
      { x: 1910, y: 230, radius: 70, speed: -2.1, angle: 0.7, label: "T-M1" },
    ];

    // Current vents in Lower Lane B
    this.currents = [
      { x: 640, y: 410, w: 90, h: 200, fx: 0, fy: -85, label: "FLOW" },
      { x: 1220, y: 415, w: 110, h: 200, fx: -80, fy: 0, label: "FLOW" },
    ];

    // Landmarks clearly naming the split lanes
    this.landmarks = [
      { x: 170, y: 115, title: "SPLIT", sub: "CHOOSE ROUTE" },
      { x: 620, y: 105, title: "LANE A", sub: "UPPER TURBINE RUN" },
      { x: 620, y: 650, title: "LANE B", sub: "LOWER CONDUIT BYPASS" },
      { x: 2090, y: 115, title: "MERGE", sub: "AIRLOCK EXIT" },
    ];

    // Circuit puzzle at the start fork (keeps same F control)
    this.circuit = {
      solved: false,
      interactRadius: 58,
      gen: { x: 235, y: 460 },
      relay: { x: 435, y: 460 },
      nodes: [
        { id: "N1", x: 290, y: 460, on: true, near: false },
        { id: "N2", x: 340, y: 460, on: false, near: false },
        { id: "N3", x: 390, y: 460, on: false, near: false },
      ],
    };

    // Coordinated Sentry Patrols in BOTH split lanes (offset timing)
    this.sentries = [
      // Upper Lane A sentry
      {
        x1: 580, y1: 195,
        x2: 800, y2: 195,
        x: 580, y: 195,
        speed: 92,
        dir: 1,
        facing: 1,
        range: 165,
        halfAngle: 0.3,
        detected: false,
      },
      // Lower Lane B sentries (opposing phase)
      {
        x1: 860, y1: 470,
        x2: 1160, y2: 470,
        x: 860, y: 470,
        speed: 96,
        dir: 1,
        facing: 1,
        range: 175,
        halfAngle: 0.31,
        detected: false,
      },
      {
        x1: 1520, y1: 580,
        x2: 1840, y2: 580,
        x: 1840, y: 580,
        speed: 100,
        dir: -1,
        facing: -1,
        range: 180,
        halfAngle: 0.31,
        detected: false,
      },
    ];

    // Coordinated Rotating Spotlights covering BOTH split lanes (tighter timing)
    this.sweepingLights = [
      // Upper Lane A spotlight (mounted on ceiling)
      {
        x: 1560,
        y: 66,
        range: 315,
        halfAngle: 0.19,
        baseAngle: Math.PI / 2,
        swing: 0.68,
        speed: 1.15,
        phase: 0.0,
        angle: Math.PI / 2,
        detected: false,
      },
      // Lower Lane B spotlight (mounted under central bulkhead, opposing phase)
      {
        x: 1120,
        y: 398,
        range: 285,
        halfAngle: 0.19,
        baseAngle: Math.PI / 2,
        swing: 0.62,
        speed: 1.15,
        phase: Math.PI,
        angle: Math.PI / 2,
        detected: false,
      },
    ];

    // Prism spotlight in merge zone (keeps same Q/E controls)
    this.spotlight = {
      sourceX: 1740,
      sourceY: 420,
      prismX: 1890,
      prismY: 420,
      prismRadius: 34,
      interactRadius: 96,
      beamAngle: 0,
      targetX: 1890,
      targetY: 165,
      sensorRadius: 26,
      activated: false,
      engaged: false,
      beamEndX: 2130,
      beamEndY: 420,
    };

    // Flywheel & Sluice Gate before Exit Airlock (keeps same E/Space control)
    this.flywheel = {
      x: 1965,
      y: 355,
      radius: 42,
      interactRadius: 92,
      angle: 0,
      angularVel: 0,
      maxAngularVel: 9.0,
      openThreshold: 2.2,
      engaged: false,
    };
    this.sluiceGate = {
      x: 2066,
      y: 238,
      w: 32,
      closedH: 247,
      h: 247,
      openProgress: 0,
    };

    // Upper lane safe route (used for minimap + dashed guide)
    this.safeRoute = [
      { x: 130, y: 360 },
      { x: 380, y: 360 },
      { x: 520, y: 215 },
      { x: 1090, y: 260 },
      { x: 1560, y: 200 },
      { x: 1890, y: 355 },
      { x: 2330, y: 360 },
    ];

    // Lower lane safe route (clearly drawn as second readable path)
    this.lowerRoute = [
      { x: 380, y: 360 },
      { x: 520, y: 500 },
      { x: 1090, y: 495 },
      { x: 1580, y: 560 },
      { x: 1890, y: 355 },
    ];

    this.bgPillars = [];
    for (let x = 140; x < this.width; x += 240) {
      this.bgPillars.push({ x, w: 54 });
    }
  }

  _renderSafeRoute(ctx, time) {
    // Draw Upper Lane A
    super._renderSafeRoute(ctx, time);

    // Draw Lower Lane B with distinct teal dashed guide
    ctx.save();
    ctx.strokeStyle = "rgba(45, 212, 191, 0.22)";
    ctx.lineWidth = 10;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    this.lowerRoute.forEach((pt, i) => {
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();

    ctx.strokeStyle = "rgba(94, 234, 212, 0.65)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 16]);
    ctx.lineDashOffset = -time * 42;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
}
