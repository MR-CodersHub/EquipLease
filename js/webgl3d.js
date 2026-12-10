/* ==========================================================================
   EquipLease — Native WebGL 3D Engine, Custom GLSL Shaders & Procedural Mesh Core
   Zero external libraries. Pure Vanilla ES6 JavaScript + WebGL1.
   ========================================================================== */

(() => {
  'use strict';

  /* ---------- 1. 4x4 Column-Major Matrix & Vector Math ---------- */
  const Mat4 = {
    create() {
      const out = new Float32Array(16);
      out[0] = out[5] = out[10] = out[15] = 1;
      return out;
    },
    clone(a) {
      return new Float32Array(a);
    },
    multiply(a, b) {
      const out = new Float32Array(16);
      for (let c = 0; c < 4; c++) {
        const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
        out[c * 4]     = a[0] * b0 + a[4] * b1 + a[8]  * b2 + a[12] * b3;
        out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9]  * b2 + a[13] * b3;
        out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
        out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
      }
      return out;
    },
    perspective(fovyRad, aspect, near, far) {
      const f = 1.0 / Math.tan(fovyRad / 2);
      const nf = 1 / (near - far);
      const out = new Float32Array(16);
      out[0] = f / aspect;
      out[5] = f;
      out[10] = (far + near) * nf;
      out[11] = -1;
      out[14] = 2 * far * near * nf;
      return out;
    },
    lookAt(eye, center, up = [0, 1, 0]) {
      let zx = eye[0] - center[0], zy = eye[1] - center[1], zz = eye[2] - center[2];
      let len = Math.hypot(zx, zy, zz) || 1;
      zx /= len; zy /= len; zz /= len;

      let xx = up[1] * zz - up[2] * zy;
      let xy = up[2] * zx - up[0] * zz;
      let xz = up[0] * zy - up[1] * zx;
      len = Math.hypot(xx, xy, xz) || 1;
      xx /= len; xy /= len; xz /= len;

      const yx = zy * xz - zz * xy;
      const yy = zz * xx - zx * xz;
      const yz = zx * xy - zy * xx;

      const out = new Float32Array(16);
      out[0] = xx; out[4] = xy; out[8]  = xz; out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
      out[1] = yx; out[5] = yy; out[9]  = yz; out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
      out[2] = zx; out[6] = zy; out[10] = zz; out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
      out[15] = 1;
      return out;
    },
    translate(m, x, y, z) {
      const t = this.create();
      t[12] = x; t[13] = y; t[14] = z;
      return this.multiply(m, t);
    },
    scale(m, x, y, z) {
      const s = this.create();
      s[0] = x; s[5] = y; s[10] = z;
      return this.multiply(m, s);
    },
    rotateX(m, rad) {
      const c = Math.cos(rad), s = Math.sin(rad);
      const r = this.create();
      r[5] = c; r[6] = s; r[9] = -s; r[10] = c;
      return this.multiply(m, r);
    },
    rotateY(m, rad) {
      const c = Math.cos(rad), s = Math.sin(rad);
      const r = this.create();
      r[0] = c; r[2] = -s; r[8] = s; r[10] = c;
      return this.multiply(m, r);
    },
    rotateZ(m, rad) {
      const c = Math.cos(rad), s = Math.sin(rad);
      const r = this.create();
      r[0] = c; r[1] = s; r[4] = -s; r[5] = c;
      return this.multiply(m, r);
    },
    transformVec4(m, v) {
      const [x, y, z, w = 1] = v;
      return [
        m[0] * x + m[4] * y + m[8]  * z + m[12] * w,
        m[1] * x + m[5] * y + m[9]  * z + m[13] * w,
        m[2] * x + m[6] * y + m[10] * z + m[14] * w,
        m[3] * x + m[7] * y + m[11] * z + m[15] * w
      ];
    },
    extractMat3Normal(m) {
      // Upper 3x3 inverse-transpose for uniform/non-uniform scaling
      const a00 = m[0], a01 = m[1], a02 = m[2];
      const a10 = m[4], a11 = m[5], a12 = m[6];
      const a20 = m[8], a21 = m[9], a22 = m[10];
      const b01 = a22 * a11 - a12 * a21;
      const b11 = -a22 * a10 + a12 * a20;
      const b21 = a21 * a10 - a11 * a20;
      let det = a00 * b01 + a01 * b11 + a02 * b21;
      if (!det) return new Float32Array([1,0,0, 0,1,0, 0,0,1]);
      det = 1.0 / det;
      return new Float32Array([
        b01 * det,
        (-a22 * a01 + a02 * a21) * det,
        (a12 * a01 - a02 * a11) * det,
        b11 * det,
        (a22 * a00 - a02 * a20) * det,
        (-a12 * a00 + a02 * a10) * det,
        b21 * det,
        (-a21 * a00 + a01 * a20) * det,
        (a11 * a00 - a01 * a10) * det
      ]);
    }
  };

  /* ---------- 2. Procedural Industrial Geometry Builders ---------- */
  function pushTri(pos, norm, p1, p2, p3, forcedNormal = null) {
    pos.push(p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], p3[0], p3[1], p3[2]);
    let nx, ny, nz;
    if (forcedNormal) {
      [nx, ny, nz] = forcedNormal;
    } else {
      const ux = p2[0] - p1[0], uy = p2[1] - p1[1], uz = p2[2] - p1[2];
      const vx = p3[0] - p1[0], vy = p3[1] - p1[1], vz = p3[2] - p1[2];
      nx = uy * vz - uz * vy;
      ny = uz * vx - ux * vz;
      nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
    }
    norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
  }

  function pushQuad(pos, norm, a, b, c, d, forcedNormal = null) {
    pushTri(pos, norm, a, b, c, forcedNormal);
    pushTri(pos, norm, a, c, d, forcedNormal);
  }

  const Geometry = {
    box(w = 1, h = 1, d = 1) {
      const x = w / 2, y = h / 2, z = d / 2;
      const pos = [], norm = [];
      // Front (+Z)
      pushQuad(pos, norm, [-x,-y,z], [x,-y,z], [x,y,z], [-x,y,z], [0,0,1]);
      // Back (-Z)
      pushQuad(pos, norm, [x,-y,-z], [-x,-y,-z], [-x,y,-z], [x,y,-z], [0,0,-1]);
      // Top (+Y)
      pushQuad(pos, norm, [-x,y,z], [x,y,z], [x,y,-z], [-x,y,-z], [0,1,0]);
      // Bottom (-Y)
      pushQuad(pos, norm, [-x,-y,-z], [x,-y,-z], [x,-y,z], [-x,-y,z], [0,-1,0]);
      // Right (+X)
      pushQuad(pos, norm, [x,-y,z], [x,-y,-z], [x,y,-z], [x,y,z], [1,0,0]);
      // Left (-X)
      pushQuad(pos, norm, [-x,-y,-z], [-x,-y,z], [-x,y,z], [-x,y,-z], [-1,0,0]);
      return { positions: new Float32Array(pos), normals: new Float32Array(norm), count: pos.length / 3 };
    },

    /* Tapered Heavy Girder / Excavator Boom Section along +X from 0 to len */
    taperArm(w0, h0, w1, h1, len) {
      const pos = [], norm = [];
      const a0 = [0, -h0/2,  w0/2], b0 = [0, -h0/2, -w0/2], c0 = [0, h0/2, -w0/2], d0 = [0, h0/2,  w0/2];
      const a1 = [len, -h1/2, w1/2], b1 = [len, -h1/2, -w1/2], c1 = [len, h1/2, -w1/2], d1 = [len, h1/2, w1/2];
      pushQuad(pos, norm, a0, b0, c0, d0); // base cap
      pushQuad(pos, norm, b1, a1, d1, c1); // tip cap
      pushQuad(pos, norm, a0, a1, b1, b0); // bottom
      pushQuad(pos, norm, d0, c0, c1, d1); // top
      pushQuad(pos, norm, a0, d0, d1, a1); // +Z side
      pushQuad(pos, norm, b0, b1, c1, c0); // -Z side
      return { positions: new Float32Array(pos), normals: new Float32Array(norm), count: pos.length / 3 };
    },

    /* Slanted Counterweight / Cab Hood Block */
    wedgeBox(w, h, d, topSlopeX = 0.22) {
      const x = w / 2, y = h / 2, z = d / 2;
      const pos = [], norm = [];
      const flb = [-x,-y, z], frb = [x,-y, z], frt = [x - topSlopeX, y, z], flt = [-x + topSlopeX*0.3, y, z];
      const blb = [-x,-y,-z], brb = [x,-y,-z], brt = [x - topSlopeX, y,-z], blt = [-x + topSlopeX*0.3, y,-z];
      pushQuad(pos, norm, flb, frb, frt, flt);
      pushQuad(pos, norm, brb, blb, blt, brt);
      pushQuad(pos, norm, flt, frt, brt, blt);
      pushQuad(pos, norm, blb, brb, frb, flb);
      pushQuad(pos, norm, frb, brb, brt, frt);
      pushQuad(pos, norm, blb, flb, flt, blt);
      return { positions: new Float32Array(pos), normals: new Float32Array(norm), count: pos.length / 3 };
    },

    /* Cylinder centered along Y axis */
    cylinder(rTop = 0.5, rBot = 0.5, h = 1, segs = 16) {
      const pos = [], norm = [];
      const yT = h / 2, yB = -h / 2;
      const slope = (rBot - rTop) / h;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const c0 = Math.cos(a0), s0 = Math.sin(a0);
        const c1 = Math.cos(a1), s1 = Math.sin(a1);

        const t0 = [c0 * rTop, yT, s0 * rTop];
        const t1 = [c1 * rTop, yT, s1 * rTop];
        const b0 = [c0 * rBot, yB, s0 * rBot];
        const b1 = [c1 * rBot, yB, s1 * rBot];

        // Side faces with smooth radial normals
        const n0 = [c0, slope, s0], n1 = [c1, slope, s1];
        const l0 = Math.hypot(...n0) || 1, l1 = Math.hypot(...n1) || 1;
        n0[0] /= l0; n0[1] /= l0; n0[2] /= l0;
        n1[0] /= l1; n1[1] /= l1; n1[2] /= l1;

        pos.push(...b0, ...t0, ...t1, ...b0, ...t1, ...b1);
        norm.push(...n0, ...n0, ...n1, ...n0, ...n1, ...n1);

        if (rTop > 0) pushTri(pos, norm, [0, yT, 0], t1, t0, [0, 1, 0]);
        if (rBot > 0) pushTri(pos, norm, [0, yB, 0], b0, b1, [0, -1, 0]);
      }
      return { positions: new Float32Array(pos), normals: new Float32Array(norm), count: pos.length / 3 };
    },

    /* Real Toothed Mechanical Gear */
    gear(outerR = 1, innerR = 0.72, thick = 0.25, teeth = 12) {
      const pos = [], norm = [];
      const zF = thick / 2, zB = -thick / 2;
      const totalSeg = teeth * 4;
      for (let i = 0; i < totalSeg; i++) {
        const a0 = (i / totalSeg) * Math.PI * 2;
        const a1 = ((i + 1) / totalSeg) * Math.PI * 2;
        const phase = i % 4;
        const r0 = (phase === 1 || phase === 2) ? outerR : innerR;
        const r1 = (phase === 1) ? outerR : ((phase === 2) ? innerR : ((phase === 0) ? outerR : innerR));
        const rad0 = (phase === 1 || phase === 2) ? outerR : innerR * 1.08;
        const rad1 = (phase === 0 || phase === 1) ? outerR : innerR * 1.08;

        const p0f = [Math.cos(a0) * rad0, Math.sin(a0) * rad0, zF];
        const p1f = [Math.cos(a1) * rad1, Math.sin(a1) * rad1, zF];
        const p0b = [Math.cos(a0) * rad0, Math.sin(a0) * rad0, zB];
        const p1b = [Math.cos(a1) * rad1, Math.sin(a1) * rad1, zB];

        pushTri(pos, norm, [0, 0, zF], p0f, p1f, [0, 0, 1]);
        pushTri(pos, norm, [0, 0, zB], p1b, p0b, [0, 0, -1]);
        pushQuad(pos, norm, p0b, p1b, p1f, p0f);
      }
      return { positions: new Float32Array(pos), normals: new Float32Array(norm), count: pos.length / 3 };
    },

    /* Curved Excavator Bucket Scoop */
    bucket(width = 0.72, radius = 0.52) {
      const pos = [], norm = [];
      const w = width / 2;
      const segs = 7;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 1.15 - 0.25;
        const a1 = ((i + 1) / segs) * Math.PI * 1.15 - 0.25;
        const x0 = Math.cos(a0) * radius, y0 = Math.sin(a0) * radius;
        const x1 = Math.cos(a1) * radius, y1 = Math.sin(a1) * radius;
        // Outer & inner walls
        pushQuad(pos, norm, [x0, y0, w], [x1, y1, w], [x1, y1, -w], [x0, y0, -w]);
        pushQuad(pos, norm, [x0*0.86, y0*0.86, -w], [x1*0.86, y1*0.86, -w], [x1*0.86, y1*0.86, w], [x0*0.86, y0*0.86, w]);
        // Side cheek plates
        pushTri(pos, norm, [0, 0, w], [x0, y0, w], [x1, y1, w], [0, 0, 1]);
        pushTri(pos, norm, [0, 0, -w], [x1, y1, -w], [x0, y0, -w], [0, 0, -1]);
      }
      return { positions: new Float32Array(pos), normals: new Float32Array(norm), count: pos.length / 3 };
    },

    /* Sphere for 3D Globe / Hubs */
    sphere(r = 1, lat = 16, lon = 24) {
      const pos = [], norm = [];
      for (let i = 0; i < lat; i++) {
        const t0 = (i / lat) * Math.PI, t1 = ((i + 1) / lat) * Math.PI;
        for (let j = 0; j < lon; j++) {
          const p0 = (j / lon) * Math.PI * 2, p1 = ((j + 1) / lon) * Math.PI * 2;
          const pt = (t, p) => [Math.sin(t) * Math.cos(p), Math.cos(t), Math.sin(t) * Math.sin(p)];
          const n00 = pt(t0, p0), n10 = pt(t1, p0), n11 = pt(t1, p1), n01 = pt(t0, p1);
          const v = n => [n[0]*r, n[1]*r, n[2]*r];
          pos.push(...v(n00), ...v(n10), ...v(n11), ...v(n00), ...v(n11), ...v(n01));
          norm.push(...n00, ...n10, ...n11, ...n00, ...n11, ...n01);
        }
      }
      return { positions: new Float32Array(pos), normals: new Float32Array(norm), count: pos.length / 3 };
    },

    /* Large XZ Floor Quad for Shader Grid */
    groundPlane(size = 28) {
      const s = size / 2;
      const pos = [-s,0,s, s,0,s, s,0,-s, -s,0,s, s,0,-s, -s,0,-s];
      const norm = [0,1,0, 0,1,0, 0,1,0, 0,1,0, 0,1,0, 0,1,0];
      return { positions: new Float32Array(pos), normals: new Float32Array(norm), count: 6 };
    }
  };

  /* ---------- 3. GLSL Shaders ---------- */
  const VS_SRC = `
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    uniform mat4 uMVP;
    uniform mat4 uModel;
    uniform mat3 uNormalMat;
    varying vec3 vNormal;
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = uModel * vec4(aPosition, 1.0);
      vWorldPos = wp.xyz;
      vNormal = normalize(uNormalMat * aNormal);
      gl_Position = uMVP * vec4(aPosition, 1.0);
    }
  `;

  const FS_SRC = `
    precision mediump float;
    varying vec3 vNormal;
    varying vec3 vWorldPos;
    uniform vec3 uCameraPos;
    uniform vec3 uColor;
    uniform vec3 uEmissive;
    uniform vec3 uFogColor;
    uniform float uMetalness;
    uniform float uAlpha;
    uniform float uIsFloor;
    uniform float uWireframe;

    void main() {
      vec3 N = normalize(vNormal);
      vec3 V = normalize(uCameraPos - vWorldPos);

      if (uIsFloor > 0.5) {
        float dist = length(vWorldPos.xz);
        float fade = exp(-dist * 0.17);
        // Brushed circular turntable calibration rings (ZERO square/checked grids)
        float ringOuter = smoothstep(0.055, 0.0, abs(dist - 2.95)) * 0.58;
        float ringInner = smoothstep(0.035, 0.0, abs(dist - 1.85)) * 0.32;
        float turntableDisk = smoothstep(3.05, 2.85, dist) * 0.12;
        // Soft elliptical directional studio floor sheen + contact shadow under machine
        float radialBrush = 0.04 * sin(dist * 18.0);
        float contactShadow = smoothstep(0.55, 2.45, dist);
        vec3 basePlate = mix(uFogColor, uFogColor + vec3(0.06, 0.07, 0.09), turntableDisk + radialBrush);
        vec3 amberRing = vec3(0.95, 0.54, 0.06);
        vec3 floorCol = mix(basePlate, amberRing, clamp(ringOuter + ringInner, 0.0, 1.0));
        floorCol *= mix(0.32, 1.0, contactShadow);
        gl_FragColor = vec4(mix(uFogColor, floorCol, fade), fade * 0.94);
        return;
      }

      if (uWireframe > 0.5) {
        float fres = pow(1.0 - max(dot(N, V), 0.0), 1.6);
        float scan = 0.5 + 0.5 * sin(vWorldPos.y * 36.0);
        vec3 baseHolo = vec3(0.06, 0.14, 0.22);
        vec3 rimHolo = mix(vec3(0.95, 0.54, 0.08), vec3(0.35, 0.85, 1.0), scan * 0.45);
        vec3 wCol = mix(baseHolo, rimHolo, clamp(fres * 1.45 + scan * 0.18, 0.0, 1.0));
        gl_FragColor = vec4(wCol, clamp(0.34 + fres * 0.65, 0.34, 0.96));
        return;
      }

      // 3-Point Industrial Studio Lighting
      vec3 L1 = normalize(vec3(6.5, 9.5, 6.0) - vWorldPos);   // Key Warm Sun/Amber
      vec3 L2 = normalize(vec3(-7.0, 4.0, -5.5) - vWorldPos); // Copper Rim Backlight
      vec3 L3 = normalize(vec3(-3.5, 7.0, 4.5));              // Cool Titanium Fill

      float diff1 = max(dot(N, L1), 0.0);
      float diff2 = max(dot(N, L2), 0.0);
      float diff3 = max(dot(N, L3), 0.0);

      vec3 H1 = normalize(L1 + V);
      vec3 H2 = normalize(L2 + V);
      float shininess = mix(14.0, 72.0, uMetalness);
      float spec1 = pow(max(dot(N, H1), 0.0), shininess) * mix(0.22, 1.25, uMetalness);
      float spec2 = pow(max(dot(N, H2), 0.0), shininess * 0.7) * mix(0.15, 0.7, uMetalness);

      float hemi = N.y * 0.5 + 0.5;
      vec3 ambient = mix(vec3(0.08, 0.09, 0.12), vec3(0.22, 0.25, 0.30), hemi) * uColor;

      vec3 lit = ambient
        + uColor * (diff1 * vec3(1.05, 0.95, 0.84) * 1.15)
        + uColor * (diff2 * vec3(0.95, 0.45, 0.16) * 0.62)
        + uColor * (diff3 * vec3(0.45, 0.60, 0.82) * 0.48)
        + vec3(1.0, 0.92, 0.76) * spec1
        + vec3(1.0, 0.56, 0.18) * spec2;

      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2) * mix(0.18, 0.52, uMetalness);
      lit += fresnel * vec3(1.0, 0.55, 0.12) + uEmissive;

      float dist = length(uCameraPos - vWorldPos);
      float fogFactor = clamp((dist - 10.0) / 20.0, 0.0, 0.85);
      vec3 finalCol = mix(lit, uFogColor, fogFactor);
      gl_FragColor = vec4(finalCol, uAlpha);
    }
  `;

  function compileShader(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn('WebGL shader error:', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  /* ---------- 4. Reusable Native WebGL Stage Runner ---------- */
  class WebGLStage {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.options = options;
      this.gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'high-performance' });
      if (!this.gl) {
        if (options.onUnsupported) options.onUnsupported(canvas);
        return;
      }

      const gl = this.gl;
      const vs = compileShader(gl, gl.VERTEX_SHADER, VS_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FS_SRC);
      if (!vs || !fs) {
        if (options.onUnsupported) options.onUnsupported(canvas);
        return;
      }

      this.prog = gl.createProgram();
      gl.attachShader(this.prog, vs);
      gl.attachShader(this.prog, fs);
      gl.linkProgram(this.prog);
      gl.useProgram(this.prog);

      this.locs = {
        aPosition: gl.getAttribLocation(this.prog, 'aPosition'),
        aNormal: gl.getAttribLocation(this.prog, 'aNormal'),
        uMVP: gl.getUniformLocation(this.prog, 'uMVP'),
        uModel: gl.getUniformLocation(this.prog, 'uModel'),
        uNormalMat: gl.getUniformLocation(this.prog, 'uNormalMat'),
        uCameraPos: gl.getUniformLocation(this.prog, 'uCameraPos'),
        uColor: gl.getUniformLocation(this.prog, 'uColor'),
        uEmissive: gl.getUniformLocation(this.prog, 'uEmissive'),
        uFogColor: gl.getUniformLocation(this.prog, 'uFogColor'),
        uMetalness: gl.getUniformLocation(this.prog, 'uMetalness'),
        uAlpha: gl.getUniformLocation(this.prog, 'uAlpha'),
        uIsFloor: gl.getUniformLocation(this.prog, 'uIsFloor'),
        uWireframe: gl.getUniformLocation(this.prog, 'uWireframe')
      };

      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      this.meshCache = new Map();
      this.yaw = options.initialYaw ?? 0.68;
      this.pitch = options.initialPitch ?? 0.34;
      this.targetYaw = this.yaw;
      this.targetPitch = this.pitch;
      this.zoom = options.initialZoom ?? 6.2;
      this.targetZoom = this.zoom;
      this.center = options.center ?? [0, 0.95, 0];
      this.autoOrbit = options.autoOrbit ?? true;
      this.wireframe = false;
      this.mouseHoverX = 0;
      this.mouseHoverY = 0;
      this.isDragging = false;
      this.isVisible = true;
      this.time = 0;
      this.lastFrame = performance.now();
      this.currentVP = Mat4.create();

      this.bindEvents();
      this.resize();
      this.observeVisibility();
      this.loop(performance.now());
    }

    uploadMesh(key, geo) {
      if (this.meshCache.has(key)) return this.meshCache.get(key);
      const gl = this.gl;
      const posBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, geo.positions, gl.STATIC_DRAW);

      const normBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
      gl.bufferData(gl.ARRAY_BUFFER, geo.normals, gl.STATIC_DRAW);

      const item = { posBuf, normBuf, count: geo.count };
      this.meshCache.set(key, item);
      return item;
    }

    drawMesh(mesh, modelMatrix, opts = {}) {
      const gl = this.gl;
      const {
        color = [0.95, 0.54, 0.05],
        emissive = [0, 0, 0],
        metalness = 0.45,
        alpha = 1.0,
        isFloor = false
      } = opts;

      const mvp = Mat4.multiply(this.currentVP, modelMatrix);
      const nMat = Mat4.extractMat3Normal(modelMatrix);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
      gl.enableVertexAttribArray(this.locs.aPosition);
      gl.vertexAttribPointer(this.locs.aPosition, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normBuf);
      gl.enableVertexAttribArray(this.locs.aNormal);
      gl.vertexAttribPointer(this.locs.aNormal, 3, gl.FLOAT, false, 0, 0);

      gl.uniformMatrix4fv(this.locs.uMVP, false, mvp);
      gl.uniformMatrix4fv(this.locs.uModel, false, modelMatrix);
      gl.uniformMatrix3fv(this.locs.uNormalMat, false, nMat);
      gl.uniform3fv(this.locs.uColor, color);
      gl.uniform3fv(this.locs.uEmissive, emissive);
      gl.uniform1f(this.locs.uMetalness, metalness);
      gl.uniform1f(this.locs.uAlpha, alpha);
      gl.uniform1f(this.locs.uIsFloor, isFloor ? 1.0 : 0.0);
      gl.uniform1f(this.locs.uWireframe, (!isFloor && this.wireframe) ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
    }

    projectToScreen(worldPos) {
      const v = Mat4.transformVec4(this.currentVP, [worldPos[0], worldPos[1], worldPos[2], 1]);
      if (v[3] <= 0.001) return { x: 0, y: 0, visible: false };
      const ndcX = v[0] / v[3];
      const ndcY = v[1] / v[3];
      const w = this.canvas.clientWidth || 1;
      const h = this.canvas.clientHeight || 1;
      return {
        x: (ndcX * 0.5 + 0.5) * w,
        y: (-ndcY * 0.5 + 0.5) * h,
        visible: Math.abs(ndcX) <= 1.15 && Math.abs(ndcY) <= 1.15
      };
    }

    bindEvents() {
      let lastX = 0, lastY = 0;
      this.canvas.addEventListener('pointerdown', (e) => {
        this.isDragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        this.canvas.setPointerCapture?.(e.pointerId);
      });
      this.canvas.addEventListener('pointermove', (e) => {
        const r = this.canvas.getBoundingClientRect();
        this.mouseHoverX = ((e.clientX - r.left) / Math.max(r.width, 1) - 0.5) * 0.35;
        this.mouseHoverY = ((e.clientY - r.top) / Math.max(r.height, 1) - 0.5) * 0.18;
        if (!this.isDragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        this.targetYaw -= dx * 0.0095;
        this.targetPitch = Math.max(0.08, Math.min(1.15, this.targetPitch + dy * 0.0065));
      });
      const stopDrag = () => { this.isDragging = false; };
      this.canvas.addEventListener('pointerup', stopDrag);
      this.canvas.addEventListener('pointercancel', stopDrag);
      this.canvas.addEventListener('wheel', (e) => {
        if (!this.options.enableWheelZoom) return;
        e.preventDefault();
        this.targetZoom = Math.max(3.6, Math.min(10.5, this.targetZoom + e.deltaY * 0.004));
      }, { passive: false });

      window.addEventListener('resize', () => this.resize());
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const isMobile = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      const w = Math.max(240, Math.round(rect.width * dpr));
      const h = Math.max(200, Math.round(rect.height * dpr));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      this.gl.viewport(0, 0, w, h);
    }

    observeVisibility() {
      if (!('IntersectionObserver' in window)) return;
      const obs = new IntersectionObserver((entries) => {
        this.isVisible = entries[0].isIntersecting;
      }, { threshold: 0.05 });
      obs.observe(this.canvas);
    }

    loop(now) {
      const dt = Math.min((now - this.lastFrame) / 1000, 0.05);
      this.lastFrame = now;
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      if (this.isVisible) {
        if (!reduced) this.time += dt;
        if (this.autoOrbit && !this.isDragging && !reduced) {
          this.targetYaw += dt * (this.options.orbitSpeed ?? 0.22);
        }

        const effectiveYaw = this.targetYaw + (this.isDragging ? 0 : this.mouseHoverX);
        const effectivePitch = Math.max(0.08, Math.min(1.18, this.targetPitch + (this.isDragging ? 0 : this.mouseHoverY)));
        this.yaw += (effectiveYaw - this.yaw) * 0.08;
        this.pitch += (effectivePitch - this.pitch) * 0.08;
        this.zoom += (this.targetZoom - this.zoom) * 0.1;

        const gl = this.gl;
        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        const fog = isLight ? [0.89, 0.91, 0.93] : [0.05, 0.06, 0.085];

        gl.clearColor(fog[0], fog[1], fog[2], 0.0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniform3fv(this.locs.uFogColor, fog);

        const ex = this.center[0] + this.zoom * Math.cos(this.pitch) * Math.sin(this.yaw);
        const ey = this.center[1] + this.zoom * Math.sin(this.pitch);
        const ez = this.center[2] + this.zoom * Math.cos(this.pitch) * Math.cos(this.yaw);
        const eye = [ex, ey, ez];
        gl.uniform3fv(this.locs.uCameraPos, eye);

        const aspect = (this.canvas.width || 800) / Math.max(this.canvas.height || 500, 1);
        const proj = Mat4.perspective(0.74, aspect, 0.2, 60.0);
        const view = Mat4.lookAt(eye, this.center, [0, 1, 0]);
        this.currentVP = Mat4.multiply(proj, view);

        if (this.options.onRender) {
          this.options.onRender(this, dt);
        }
      }
      requestAnimationFrame((t) => this.loop(t));
    }
  }

  window.EquipLease = window.EquipLease || {};
  window.EquipLease.WebGL3D = { Mat4, Geometry, WebGLStage };
})();
