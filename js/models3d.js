/* ==========================================================================
   EquipLease — Procedural 3D Industrial Machinery Assemblies (Native WebGL)
   ========================================================================== */

(() => {
  'use strict';

  const getGL = () => window.EquipLease.WebGL3D;

  const PALETTE = {
    AMBER:    [0.95, 0.54, 0.04],
    COPPER:   [0.78, 0.41, 0.21],
    OBSIDIAN: [0.14, 0.16, 0.20],
    DARK:     [0.07, 0.08, 0.10],
    STEEL:    [0.58, 0.63, 0.70],
    CHROME:   [0.86, 0.90, 0.96],
    GLASS:    [0.12, 0.28, 0.42]
  };

  /* Helper to draw an oriented hydraulic cylinder between two local points in a parent matrix */
  function drawLinkCylinder(stage, parentM, boxMesh, cylMesh, pA, pB, rOuter = 0.06, rRod = 0.036) {
    const { Mat4 } = getGL();
    const dx = pB[0] - pA[0], dy = pB[1] - pA[1], dz = pB[2] - pA[2];
    const len = Math.hypot(dx, dy, dz) || 0.001;
    const midX = (pA[0] + pB[0]) * 0.5;
    const midY = (pA[1] + pB[1]) * 0.5;
    const midZ = (pA[2] + pB[2]) * 0.5;
    const rotZ = Math.atan2(dy, dx) - Math.PI / 2;

    let mBarrel = Mat4.translate(parentM, midX - dx * 0.15, midY - dy * 0.15, midZ);
    mBarrel = Mat4.rotateZ(mBarrel, rotZ);
    mBarrel = Mat4.scale(mBarrel, rOuter, len * 0.62, rOuter);
    stage.drawMesh(cylMesh, mBarrel, { color: PALETTE.DARK, metalness: 0.75 });

    let mRod = Mat4.translate(parentM, midX + dx * 0.18, midY + dy * 0.18, midZ);
    mRod = Mat4.rotateZ(mRod, rotZ);
    mRod = Mat4.scale(mRod, rRod, len * 0.58, rRod);
    stage.drawMesh(cylMesh, mRod, { color: PALETTE.CHROME, metalness: 0.96 });
  }

  /* Ensure core unit meshes are cached on the stage */
  function ensurePrimitives(stage) {
    const { Geometry } = getGL();
    return {
      box: stage.uploadMesh('box', Geometry.box(1, 1, 1)),
      wedge: stage.uploadMesh('wedge', Geometry.wedgeBox(1, 1, 1, 0.24)),
      cyl: stage.uploadMesh('cyl', Geometry.cylinder(0.5, 0.5, 1, 16)),
      gear: stage.uploadMesh('gear', Geometry.gear(1, 0.72, 0.28, 12)),
      boom1: stage.uploadMesh('boom1', Geometry.taperArm(0.28, 0.42, 0.24, 0.34, 1.55)),
      boom2: stage.uploadMesh('boom2', Geometry.taperArm(0.24, 0.33, 0.20, 0.24, 1.35)),
      stick: stage.uploadMesh('stick', Geometry.taperArm(0.20, 0.28, 0.16, 0.18, 1.65)),
      bucket: stage.uploadMesh('bucket', Geometry.bucket(0.68, 0.44)),
      sphere: stage.uploadMesh('sphere', Geometry.sphere(1, 14, 20)),
      ground: stage.uploadMesh('ground', Geometry.groundPlane(26))
    };
  }

  /* Draw shared floating industrial parts (gears & couplers) in deep background space */
  function drawFloatingAmbience(stage, p, t, count = 5) {
    const { Mat4 } = getGL();
    const orbiters = [
      { r: 4.3, y: 2.3, sp: 0.28, sc: 0.34, col: PALETTE.COPPER },
      { r: 4.9, y: 1.4, sp: -0.22, sc: 0.26, col: PALETTE.STEEL },
      { r: 3.9, y: 2.8, sp: 0.36, sc: 0.22, col: PALETTE.AMBER },
      { r: 5.4, y: 1.9, sp: 0.18, sc: 0.30, col: PALETTE.STEEL },
      { r: 4.5, y: 0.9, sp: -0.31, sc: 0.20, col: PALETTE.COPPER }
    ];
    for (let i = 0; i < Math.min(count, orbiters.length); i++) {
      const o = orbiters[i];
      const ang = t * o.sp + i * 1.4;
      let m = Mat4.translate(Mat4.create(), Math.cos(ang) * o.r, o.y + Math.sin(t * 1.2 + i) * 0.22, Math.sin(ang) * o.r);
      m = Mat4.rotateY(m, t * 0.8 + i);
      m = Mat4.rotateX(m, t * 0.5 + i);
      m = Mat4.scale(m, o.sc, o.sc, o.sc);
      stage.drawMesh(p.gear, m, { color: o.col, metalness: 0.88 });
    }
  }

  const Models3D = {
    /* 1. ARTICULATED HYDRAULIC CRAWLER EXCAVATOR */
    drawExcavator(stage, state = {}) {
      const { Mat4 } = getGL();
      const p = ensurePrimitives(stage);
      const t = stage.time;

      const slew = state.slew ?? Math.sin(t * 0.45) * 0.26;
      const boomLift = state.boom ?? (0.58 + Math.sin(t * 0.8) * 0.12);
      const stickFold = state.stick ?? (-1.18 + Math.cos(t * 0.8) * 0.16);
      const bucketCurl = state.bucket ?? (-0.62 + Math.sin(t * 1.1) * 0.22);

      // Ground Shader Grid
      stage.drawMesh(p.ground, Mat4.create(), { isFloor: true });
      drawFloatingAmbience(stage, p, t, window.innerWidth < 768 ? 2 : 5);

      // --- UNDERCARRIAGE ---
      const base = Mat4.create();
      // Left & Right Track Frames
      [-0.86, 0.86].forEach((zOff) => {
        // Track belt body
        let tr = Mat4.translate(base, 0, 0.30, zOff);
        tr = Mat4.scale(tr, 2.75, 0.44, 0.48);
        stage.drawMesh(p.box, tr, { color: PALETTE.DARK, metalness: 0.22 });

        // Track frame steel side guard
        let guard = Mat4.translate(base, 0, 0.31, zOff + (zOff > 0 ? 0.04 : -0.04));
        guard = Mat4.scale(guard, 2.15, 0.24, 0.44);
        stage.drawMesh(p.box, guard, { color: PALETTE.OBSIDIAN, metalness: 0.65 });

        // Drive Sprocket & Front Idler Wheels
        [-1.24, 1.24].forEach((xEnd) => {
          let wh = Mat4.translate(base, xEnd, 0.30, zOff);
          wh = Mat4.rotateX(wh, Math.PI / 2);
          wh = Mat4.scale(wh, 0.50, 0.52, 0.50);
          stage.drawMesh(p.cyl, wh, { color: PALETTE.OBSIDIAN, metalness: 0.72 });

          let hub = Mat4.translate(base, xEnd, 0.30, zOff + (zOff > 0 ? 0.24 : -0.24));
          hub = Mat4.rotateX(hub, Math.PI / 2);
          hub = Mat4.scale(hub, 0.22, 0.1, 0.22);
          stage.drawMesh(p.cyl, hub, { color: PALETTE.AMBER, metalness: 0.85 });
        });

        // Grouser track cleats on top
        for (let g = -1.0; g <= 1.0; g += 0.33) {
          let gr = Mat4.translate(base, g, 0.53, zOff);
          gr = Mat4.scale(gr, 0.08, 0.04, 0.49);
          stage.drawMesh(p.box, gr, { color: PALETTE.STEEL, metalness: 0.8 });
        }
      });

      // X-Frame & Slew Turntable Ring
      let xBeam = Mat4.translate(base, 0, 0.36, 0);
      xBeam = Mat4.scale(xBeam, 1.25, 0.22, 1.55);
      stage.drawMesh(p.box, xBeam, { color: PALETTE.OBSIDIAN, metalness: 0.7 });

      let slewCollar = Mat4.translate(base, 0, 0.56, 0);
      slewCollar = Mat4.scale(slewCollar, 1.08, 0.22, 1.08);
      stage.drawMesh(p.cyl, slewCollar, { color: PALETTE.STEEL, metalness: 0.88 });

      // --- ROTATING UPPER HOUSE (SLEW RING) ---
      let house = Mat4.translate(base, 0, 0.70, 0);
      house = Mat4.rotateY(house, slew);

      // Main Deck Platform
      let deck = Mat4.translate(house, -0.15, 0.12, 0);
      deck = Mat4.scale(deck, 2.35, 0.22, 1.65);
      stage.drawMesh(p.box, deck, { color: PALETTE.OBSIDIAN, metalness: 0.65 });

      // Rear Heavy Counterweight Block (Molten Amber w/ Obsidian Trim)
      let cw = Mat4.translate(house, -1.08, 0.56, 0);
      cw = Mat4.scale(cw, 0.78, 0.74, 1.62);
      stage.drawMesh(p.wedge, cw, { color: PALETTE.AMBER, metalness: 0.52 });

      let cwStripe = Mat4.translate(house, -1.43, 0.44, 0);
      cwStripe = Mat4.scale(cwStripe, 0.12, 0.16, 1.64);
      stage.drawMesh(p.box, cwStripe, { color: PALETTE.DARK, metalness: 0.35, emissive: [0.18, 0.06, 0] });

      // Engine Cowling + Exhaust Stack
      let hood = Mat4.translate(house, -0.32, 0.58, 0.28);
      hood = Mat4.scale(hood, 1.25, 0.68, 0.96);
      stage.drawMesh(p.wedge, hood, { color: PALETTE.AMBER, metalness: 0.48 });

      let stack = Mat4.translate(house, -0.62, 1.06, 0.42);
      stack = Mat4.scale(stack, 0.09, 0.46, 0.09);
      stage.drawMesh(p.cyl, stack, { color: PALETTE.DARK, metalness: 0.85 });

      // Armored Operator Cabin (Left Side -Z)
      let cabBody = Mat4.translate(house, 0.26, 0.74, -0.48);
      cabBody = Mat4.scale(cabBody, 1.02, 1.08, 0.72);
      stage.drawMesh(p.box, cabBody, { color: PALETTE.OBSIDIAN, metalness: 0.62 });

      let cabRoof = Mat4.translate(house, 0.26, 1.32, -0.48);
      cabRoof = Mat4.scale(cabRoof, 1.08, 0.09, 0.78);
      stage.drawMesh(p.box, cabRoof, { color: PALETTE.AMBER, metalness: 0.55 });

      // Tinted Front & Side Cabin Glass
      let glassFront = Mat4.translate(house, 0.76, 0.80, -0.48);
      glassFront = Mat4.scale(glassFront, 0.06, 0.78, 0.58);
      stage.drawMesh(p.box, glassFront, { color: PALETTE.GLASS, metalness: 0.95, alpha: 0.84 });

      let glassSide = Mat4.translate(house, 0.28, 0.80, -0.83);
      glassSide = Mat4.scale(glassSide, 0.76, 0.76, 0.05);
      stage.drawMesh(p.box, glassSide, { color: PALETTE.GLASS, metalness: 0.95, alpha: 0.82 });

      // Glowing Amber Work Beacon
      let beacon = Mat4.translate(house, -0.58, 1.24, 0.05);
      beacon = Mat4.scale(beacon, 0.07, 0.07, 0.07);
      stage.drawMesh(p.sphere, beacon, { color: PALETTE.AMBER, emissive: [0.95, 0.52, 0.05] });

      // --- ARTICULATED HYDRAULIC BOOM ASSEMBLY ---
      // Boom Base Pivot at (+0.52, +0.42, +0.16)
      let boomBase = Mat4.translate(house, 0.52, 0.42, 0.16);
      boomBase = Mat4.rotateZ(boomBase, boomLift);

      // Main Lower Boom Section
      stage.drawMesh(p.boom1, boomBase, { color: PALETTE.AMBER, metalness: 0.52 });

      // Twin Hydraulic Lift Cylinders connecting house front to lower boom
      drawLinkCylinder(stage, house, p.box, p.cyl, [0.82, 0.20, 0.38], [0.52 + Math.cos(boomLift) * 1.15, 0.42 + Math.sin(boomLift) * 1.15, 0.38], 0.09, 0.055);
      drawLinkCylinder(stage, house, p.box, p.cyl, [0.82, 0.20, -0.06], [0.52 + Math.cos(boomLift) * 1.15, 0.42 + Math.sin(boomLift) * 1.15, -0.06], 0.09, 0.055);

      // Upper Angled Boom Section (Gooseneck)
      let boomKnee = Mat4.translate(boomBase, 1.50, 0, 0);
      boomKnee = Mat4.rotateZ(boomKnee, -0.46);
      stage.drawMesh(p.boom2, boomKnee, { color: PALETTE.AMBER, metalness: 0.52 });

      // Stick Pivot at Boom Tip (+1.32)
      let stickPivot = Mat4.translate(boomKnee, 1.32, 0, 0);
      stickPivot = Mat4.rotateZ(stickPivot, stickFold);
      stage.drawMesh(p.stick, stickPivot, { color: PALETTE.AMBER, metalness: 0.52 });

      // Upper Boom Clevis Lug + Boom-to-Stick Hydraulic Cylinder
      let clevis = Mat4.translate(boomKnee, 0.42, 0.22, 0);
      clevis = Mat4.scale(clevis, 0.14, 0.16, 0.16);
      stage.drawMesh(p.box, clevis, { color: PALETTE.OBSIDIAN, metalness: 0.8 });

      const stickLugLocalX = -0.34, stickLugLocalY = 0.16;
      const sx = 1.32 + stickLugLocalX * Math.cos(stickFold) - stickLugLocalY * Math.sin(stickFold);
      const sy = stickLugLocalX * Math.sin(stickFold) + stickLugLocalY * Math.cos(stickFold);
      drawLinkCylinder(stage, boomKnee, p.box, p.cyl, [0.42, 0.24, 0], [sx, sy, 0], 0.085, 0.05);

      // Bucket Pivot at Stick Tip (+1.60)
      let bucketPivot = Mat4.translate(stickPivot, 1.60, 0, 0);
      bucketPivot = Mat4.rotateZ(bucketPivot, bucketCurl);
      stage.drawMesh(p.bucket, bucketPivot, { color: PALETTE.OBSIDIAN, metalness: 0.72 });

      // Forged Digging Teeth on Bucket Lip
      [-0.22, -0.07, 0.07, 0.22].forEach((tz) => {
        let tooth = Mat4.translate(bucketPivot, 0.48, -0.10, tz);
        tooth = Mat4.rotateZ(tooth, -0.35);
        tooth = Mat4.scale(tooth, 0.20, 0.06, 0.07);
        stage.drawMesh(p.wedge, tooth, { color: PALETTE.CHROME, metalness: 0.92 });
      });

      // Return World Coordinates of Key Joints for Live 3D HUD Pin Projection
      const getWorld = (m) => [m[12], m[13], m[14]];
      return {
        boomPin: getWorld(boomKnee),
        bucketPin: getWorld(bucketPivot),
        cabPin: getWorld(Mat4.translate(house, 0.3, 1.38, -0.48)),
        slewPin: getWorld(Mat4.translate(base, 0, 0.58, 0.72))
      };
    },

    /* 2. ALL-TERRAIN 500T MOBILE CRANE */
    drawCrane(stage, state = {}) {
      const { Mat4 } = getGL();
      const p = ensurePrimitives(stage);
      const t = stage.time;
      const boomElev = state.boom ?? (0.72 + Math.sin(t * 0.5) * 0.14);
      const slew = state.slew ?? Math.sin(t * 0.3) * 0.35;

      stage.drawMesh(p.ground, Mat4.create(), { isFloor: true });
      drawFloatingAmbience(stage, p, t, 3);

      // 4-Axle Carrier Deck
      let chassis = Mat4.translate(Mat4.create(), 0, 0.45, 0);
      chassis = Mat4.scale(chassis, 3.6, 0.32, 1.25);
      stage.drawMesh(p.box, chassis, { color: PALETTE.OBSIDIAN, metalness: 0.65 });

      // Carrier Driving Cab
      let frontCab = Mat4.translate(Mat4.create(), 1.55, 0.78, 0);
      frontCab = Mat4.scale(frontCab, 0.85, 0.64, 1.22);
      stage.drawMesh(p.wedge, frontCab, { color: PALETTE.AMBER, metalness: 0.5 });

      // 8 Heavy Wheels
      [-1.35, -0.55, 0.35, 1.15].forEach((wx) => {
        [-0.68, 0.68].forEach((wz) => {
          let w = Mat4.translate(Mat4.create(), wx, 0.30, wz);
          w = Mat4.rotateX(w, Math.PI / 2);
          w = Mat4.scale(w, 0.58, 0.22, 0.58);
          stage.drawMesh(p.cyl, w, { color: PALETTE.DARK, metalness: 0.2 });
        });
      });

      // Deployed Outrigger Pads
      [-1.1, 0.85].forEach((ox) => {
        [-1.05, 1.05].forEach((oz) => {
          let leg = Mat4.translate(Mat4.create(), ox, 0.24, oz * 0.72);
          leg = Mat4.scale(leg, 0.14, 0.14, 0.75);
          stage.drawMesh(p.box, leg, { color: PALETTE.STEEL, metalness: 0.8 });
          let pad = Mat4.translate(Mat4.create(), ox, 0.04, oz);
          pad = Mat4.scale(pad, 0.38, 0.08, 0.38);
          stage.drawMesh(p.box, pad, { color: PALETTE.AMBER, metalness: 0.55 });
        });
      });

      // Upper Rotating Turret
      let upper = Mat4.translate(Mat4.create(), -0.35, 0.78, 0);
      upper = Mat4.rotateY(upper, slew);

      let uDeck = Mat4.scale(upper, 1.65, 0.42, 1.18);
      stage.drawMesh(p.box, uDeck, { color: PALETTE.AMBER, metalness: 0.55 });

      // Counterweight Stack
      let cw = Mat4.translate(upper, -0.78, 0.42, 0);
      cw = Mat4.scale(cw, 0.65, 0.72, 1.32);
      stage.drawMesh(p.box, cw, { color: PALETTE.OBSIDIAN, metalness: 0.72 });

      // Multi-Stage Telescopic Boom
      let boomRoot = Mat4.translate(upper, -0.15, 0.32, 0);
      boomRoot = Mat4.rotateZ(boomRoot, boomElev);
      let b1 = Mat4.translate(boomRoot, 1.1, 0, 0);
      b1 = Mat4.scale(b1, 2.4, 0.34, 0.32);
      stage.drawMesh(p.box, b1, { color: PALETTE.AMBER, metalness: 0.55 });

      let b2 = Mat4.translate(boomRoot, 2.55, 0, 0);
      b2 = Mat4.scale(b2, 1.85, 0.24, 0.24);
      stage.drawMesh(p.box, b2, { color: PALETTE.STEEL, metalness: 0.82 });

      // Hanging Hoist Cable & Hook Block
      let tip = Mat4.translate(boomRoot, 3.45, 0, 0);
      let cable = Mat4.translate(Mat4.create(), tip[12], tip[13] - 0.85, tip[14]);
      cable = Mat4.scale(cable, 0.03, 1.7, 0.03);
      stage.drawMesh(p.cyl, cable, { color: PALETTE.CHROME, metalness: 0.9 });

      let hook = Mat4.translate(Mat4.create(), tip[12], tip[13] - 1.72, tip[14]);
      hook = Mat4.scale(hook, 0.28, 0.34, 0.18);
      stage.drawMesh(p.box, hook, { color: PALETTE.AMBER, metalness: 0.7 });
    },

    /* 3. HEAVY COUNTERBALANCE FORKLIFT */
    drawForklift(stage, state = {}) {
      const { Mat4 } = getGL();
      const p = ensurePrimitives(stage);
      const t = stage.time;
      const liftY = state.boom !== undefined ? (state.boom * 1.1) : (0.55 + Math.sin(t * 1.1) * 0.42);

      stage.drawMesh(p.ground, Mat4.create(), { isFloor: true });
      drawFloatingAmbience(stage, p, t, 3);

      const base = Mat4.create();
      let body = Mat4.translate(base, -0.3, 0.56, 0);
      body = Mat4.scale(body, 2.0, 0.72, 1.15);
      stage.drawMesh(p.wedge, body, { color: PALETTE.AMBER, metalness: 0.5 });

      // 4 Wheels
      [-0.9, 0.55].forEach((wx) => {
        [-0.64, 0.64].forEach((wz) => {
          let w = Mat4.translate(base, wx, 0.28, wz);
          w = Mat4.rotateX(w, Math.PI / 2);
          const sc = wx > 0 ? 0.56 : 0.44;
          w = Mat4.scale(w, sc, 0.22, sc);
          stage.drawMesh(p.cyl, w, { color: PALETTE.DARK, metalness: 0.2 });
        });
      });

      // ROPS Overhead Guard Cage
      [-0.55, 0.35].forEach((px) => [-0.46, 0.46].forEach((pz) => {
        let post = Mat4.translate(base, px, 1.38, pz);
        post = Mat4.scale(post, 0.08, 0.96, 0.08);
        stage.drawMesh(p.box, post, { color: PALETTE.OBSIDIAN, metalness: 0.78 });
      }));
      let roof = Mat4.translate(base, -0.1, 1.88, 0);
      roof = Mat4.scale(roof, 1.05, 0.07, 1.02);
      stage.drawMesh(p.box, roof, { color: PALETTE.OBSIDIAN, metalness: 0.78 });

      // Vertical Dual Mast Rails
      [-0.38, 0.38].forEach((mz) => {
        let mast = Mat4.translate(base, 0.84, 1.48, mz);
        mast = Mat4.scale(mast, 0.14, 2.45, 0.12);
        stage.drawMesh(p.box, mast, { color: PALETTE.OBSIDIAN, metalness: 0.8 });
      });

      // Elevating Carriage + Forks + Cargo Pallet
      const cy = 0.28 + liftY;
      let carriage = Mat4.translate(base, 0.94, cy + 0.24, 0);
      carriage = Mat4.scale(carriage, 0.08, 0.56, 0.95);
      stage.drawMesh(p.box, carriage, { color: PALETTE.STEEL, metalness: 0.85 });

      [-0.28, 0.28].forEach((fz) => {
        let tine = Mat4.translate(base, 1.48, cy, fz);
        tine = Mat4.scale(tine, 1.08, 0.06, 0.12);
        stage.drawMesh(p.box, tine, { color: PALETTE.CHROME, metalness: 0.9 });
      });

      let crate = Mat4.translate(base, 1.52, cy + 0.38, 0);
      crate = Mat4.scale(crate, 0.88, 0.68, 0.94);
      stage.drawMesh(p.box, crate, { color: PALETTE.COPPER, metalness: 0.55 });
    },

    /* 4. 5-AXIS CNC MACHINING CENTER */
    drawCNC(stage, state = {}) {
      const { Mat4 } = getGL();
      const p = ensurePrimitives(stage);
      const t = stage.time;
      const gantryX = state.boom !== undefined ? (state.boom - 0.6) * 0.8 : Math.sin(t * 1.4) * 0.42;

      stage.drawMesh(p.ground, Mat4.create(), { isFloor: true });

      const base = Mat4.create();
      // Heavy Machine Bed Base
      let bed = Mat4.translate(base, 0, 0.35, 0);
      bed = Mat4.scale(bed, 2.6, 0.70, 2.1);
      stage.drawMesh(p.box, bed, { color: PALETTE.OBSIDIAN, metalness: 0.78 });

      // Side Columns + Top Header Bridge (C-Frame Architecture)
      [-1.12, 1.12].forEach((cx) => {
        let col = Mat4.translate(base, cx, 1.38, -0.15);
        col = Mat4.scale(col, 0.36, 1.45, 1.78);
        stage.drawMesh(p.box, col, { color: PALETTE.OBSIDIAN, metalness: 0.72 });
      });
      let backWall = Mat4.translate(base, 0, 1.38, -0.88);
      backWall = Mat4.scale(backWall, 2.2, 1.45, 0.32);
      stage.drawMesh(p.box, backWall, { color: PALETTE.DARK, metalness: 0.6 });

      let header = Mat4.translate(base, 0, 2.18, -0.15);
      header = Mat4.scale(header, 2.64, 0.28, 1.82);
      stage.drawMesh(p.box, header, { color: PALETTE.AMBER, metalness: 0.52 });

      // Rotating 5-Axis Trunnion Table
      let table = Mat4.translate(base, 0, 0.78, 0.15);
      table = Mat4.rotateY(table, t * 0.9);
      table = Mat4.scale(table, 1.1, 0.16, 1.1);
      stage.drawMesh(p.cyl, table, { color: PALETTE.STEEL, metalness: 0.9 });

      // Machined Workpiece Billet
      let billet = Mat4.translate(base, 0, 1.0, 0.15);
      billet = Mat4.rotateY(billet, t * 0.9);
      billet = Mat4.scale(billet, 0.58, 0.28, 0.58);
      stage.drawMesh(p.box, billet, { color: PALETTE.CHROME, metalness: 0.96 });

      // Sliding X-Axis Spindle Head
      let head = Mat4.translate(base, gantryX, 1.72, 0.15);
      head = Mat4.scale(head, 0.52, 0.58, 0.48);
      stage.drawMesh(p.box, head, { color: PALETTE.AMBER, metalness: 0.65 });

      let spindle = Mat4.translate(base, gantryX, 1.32, 0.15);
      spindle = Mat4.rotateY(spindle, t * 14);
      spindle = Mat4.scale(spindle, 0.12, 0.38, 0.12);
      stage.drawMesh(p.cyl, spindle, { color: PALETTE.CHROME, metalness: 0.98, emissive: [0.22, 0.12, 0] });
    },

    /* 5. INTERLOCKING PLANETARY GEARS (Maintenance & System Maintenance) */
    drawGears(stage, state = {}) {
      const { Mat4 } = getGL();
      const p = ensurePrimitives(stage);
      const speed = state.rpm ?? 1.0;
      const t = stage.time * speed;

      stage.drawMesh(p.ground, Mat4.create(), { isFloor: true });

      let g1 = Mat4.translate(Mat4.create(), -0.65, 1.35, 0);
      g1 = Mat4.rotateZ(g1, t * 0.9);
      g1 = Mat4.scale(g1, 1.05, 1.05, 1.2);
      stage.drawMesh(p.gear, g1, { color: PALETTE.AMBER, metalness: 0.85 });

      let g2 = Mat4.translate(Mat4.create(), 1.02, 1.35, 0);
      g2 = Mat4.rotateZ(g2, -t * 1.1 + 0.24);
      g2 = Mat4.scale(g2, 0.82, 0.82, 1.2);
      stage.drawMesh(p.gear, g2, { color: PALETTE.STEEL, metalness: 0.92 });

      let g3 = Mat4.translate(Mat4.create(), 0.20, 2.38, 0);
      g3 = Mat4.rotateZ(g3, t * 1.45);
      g3 = Mat4.scale(g3, 0.56, 0.56, 1.2);
      stage.drawMesh(p.gear, g3, { color: PALETTE.COPPER, metalness: 0.88 });
    },

    /* 6. TELEMETRY DEPOT GLOBE (Contact Us) */
    drawGlobe(stage) {
      const { Mat4 } = getGL();
      const p = ensurePrimitives(stage);
      const t = stage.time;

      let g = Mat4.translate(Mat4.create(), 0, 1.25, 0);
      g = Mat4.rotateY(g, t * 0.35);
      g = Mat4.scale(g, 1.38, 1.38, 1.38);
      stage.drawMesh(p.sphere, g, { color: PALETTE.OBSIDIAN, metalness: 0.72 });

      // Orbiting Hub Beacons (Houston, Rotterdam, Chicago, Dubai)
      const hubs = [[0.8, 0.5, 0.9], [-0.4, 0.85, 0.95], [0.95, 0.75, 0.45], [-0.95, 0.35, -0.75]];
      hubs.forEach(([x, y, z], i) => {
        let m = Mat4.translate(Mat4.create(), 0, 1.25, 0);
        m = Mat4.rotateY(m, t * 0.35);
        m = Mat4.translate(m, x * 1.15, y * 1.15, z * 1.15);
        m = Mat4.scale(m, 0.12, 0.12, 0.12);
        stage.drawMesh(p.sphere, m, { color: PALETTE.AMBER, emissive: [0.95, 0.5, 0.04] });
      });

      // Satellite Ring
      let sat = Mat4.translate(Mat4.create(), Math.cos(t * 1.1) * 2.1, 1.4 + Math.sin(t * 1.1) * 0.35, Math.sin(t * 1.1) * 2.1);
      sat = Mat4.scale(sat, 0.18, 0.18, 0.18);
      stage.drawMesh(p.box, sat, { color: PALETTE.CHROME, metalness: 0.95 });
    },

    /* 7. FLEET ALLOCATION STACK & KPI PILLARS (Plans, Dashboards, Auth, 404) */
    drawCluster(stage, state = {}) {
      const { Mat4 } = getGL();
      const p = ensurePrimitives(stage);
      const t = stage.time;
      const bars = state.bars || [1.2, 1.85, 1.45, 2.35, 1.95];

      stage.drawMesh(p.ground, Mat4.create(), { isFloor: true });

      bars.forEach((h, i) => {
        const x = (i - (bars.length - 1) / 2) * 0.92;
        const pulse = Math.sin(t * 1.8 + i * 0.8) * 0.08;
        const height = Math.max(0.4, h + pulse);
        let m = Mat4.translate(Mat4.create(), x, height * 0.5, 0);
        m = Mat4.scale(m, 0.56, height, 0.56);
        const col = i === bars.length - 1 ? PALETTE.AMBER : (i % 2 === 0 ? PALETTE.COPPER : PALETTE.STEEL);
        stage.drawMesh(p.box, m, { color: col, metalness: 0.78 });
      });
    }
  };

  window.EquipLease = window.EquipLease || {};
  window.EquipLease.Models3D = Models3D;
})();
