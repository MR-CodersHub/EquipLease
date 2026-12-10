/* ==========================================================================
   EquipLease — 3D Motion, Scroll Kinematics & WebGL Scene Orchestrator
   ========================================================================== */

(() => {
  'use strict';

  const prefersReduced = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const Motion3D = {
    init() {
      this.initScrollReveal();
      this.initScroll3DKinematics();
      this.initCounters();
      this.initTiltCards();
      this.initMagneticButtons();
      this.initHeroExcavator3D();
      this.initContextWebGLScenes();
    },

    initScrollReveal() {
      const nodes = document.querySelectorAll('[data-reveal]');
      if (!nodes.length) return;
      if (prefersReduced() || !('IntersectionObserver' in window)) {
        nodes.forEach(el => el.classList.add('is-revealed'));
        return;
      }
      const vh = window.innerHeight || 900;
      const obs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });

      nodes.forEach((el, idx) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 1.02) {
          el.style.transition = 'none';
          el.classList.add('is-revealed');
          requestAnimationFrame(() => { el.style.transition = ''; });
        } else {
          el.style.transitionDelay = `${Math.min((idx % 4) * 55, 180)}ms`;
          obs.observe(el);
        }
      });

      const revealVisible = () => {
        const curVh = window.innerHeight || 900;
        nodes.forEach(el => {
          const r = el.getBoundingClientRect();
          if (r.top < curVh * 1.15 && r.bottom > -100) el.classList.add('is-revealed');
        });
      };
      window.addEventListener('hashchange', () => setTimeout(revealVisible, 80));
      window.addEventListener('scroll', revealVisible, { passive: true });
    },

    /* Scroll-Driven 3D Transformations across typography, cards & environments */
    initScroll3DKinematics() {
      const nodes = document.querySelectorAll('[data-scroll-3d]');
      if (!nodes.length || prefersReduced()) return;

      let ticking = false;
      const update = () => {
        ticking = false;
        const vh = window.innerHeight || 800;
        nodes.forEach((el) => {
          const rect = el.getBoundingClientRect();
          // -1 (below) to 0 (center) to +1 (above)
          const centerOffset = (vh * 0.5 - (rect.top + rect.height * 0.5)) / vh;
          const clamped = Math.max(-1, Math.min(1, centerOffset));
          const mode = el.dataset.scroll3d || 'tilt';

          if (mode === 'hero-type') {
            const scrollNorm = Math.min(window.scrollY / Math.max(vh, 1), 1.2);
            el.style.transform = `perspective(1200px) translate3d(0, ${(scrollNorm * -28).toFixed(1)}px, ${(scrollNorm * -40).toFixed(1)}px) rotateX(${(scrollNorm * 6).toFixed(2)}deg)`;
          } else if (mode === 'depth-card') {
            el.style.transform = `perspective(1100px) translate3d(0, ${(clamped * -14).toFixed(1)}px, 0) rotateX(${(clamped * 5).toFixed(2)}deg)`;
          } else {
            el.style.transform = `perspective(1200px) translate3d(0, ${(clamped * -18).toFixed(1)}px, 0) rotateY(${(clamped * 3.5).toFixed(2)}deg)`;
          }
        });
      };

      update();
      window.addEventListener('scroll', () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      }, { passive: true });
    },

    initCounters() {
      const counters = document.querySelectorAll('[data-count]');
      if (!counters.length) return;
      const animateCount = (el) => {
        const target = parseFloat(el.dataset.count || '0');
        const suffix = el.dataset.suffix || '';
        const prefix = el.dataset.prefix || '';
        const decimals = (el.dataset.count || '').includes('.') ? 1 : 0;
        if (prefersReduced()) {
          el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
          return;
        }
        const start = performance.now();
        const step = (now) => {
          const t = Math.min((now - start) / 1100, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          const val = target * eased;
          el.textContent = `${prefix}${decimals ? val.toFixed(decimals) : Math.round(val).toLocaleString('en-US')}${suffix}`;
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };

      if (!('IntersectionObserver' in window)) { counters.forEach(animateCount); return; }
      const obs = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { animateCount(e.target); obs.unobserve(e.target); } });
      }, { threshold: 0.25 });
      counters.forEach(el => obs.observe(el));
    },

    initTiltCards() {
      if (prefersReduced()) return;
      document.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const card = e.target.closest('[data-tilt-card]');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1100px) rotateX(${(-ny * 6.5).toFixed(2)}deg) rotateY(${(nx * 7.5).toFixed(2)}deg) translateZ(8px)`;
      });
      document.addEventListener('pointerout', (e) => {
        const card = e.target.closest('[data-tilt-card]');
        if (!card || card.contains(e.relatedTarget)) return;
        card.style.transform = '';
      });
    },

    initMagneticButtons() {
      if (prefersReduced()) return;
      document.querySelectorAll('[data-magnetic]').forEach(btn => {
        btn.addEventListener('pointermove', (e) => {
          if (e.pointerType === 'touch') return;
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
          btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        });
        btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
      });
    },

    /* Flagship Home Hero Interactive WebGL 3D Excavator */
    initHeroExcavator3D() {
      const canvas = document.getElementById('heroExcavatorCanvas');
      if (!canvas || !window.EquipLease.WebGL3D || !window.EquipLease.Models3D) return;

      const { WebGLStage } = window.EquipLease.WebGL3D;
      const { Models3D } = window.EquipLease.Models3D ? { Models3D: window.EquipLease.Models3D } : { Models3D: null };

      const postures = {
        reach: { boom: 0.42, stick: -0.78, bucket: -0.45, slew: 0.12 },
        dig:   { boom: 0.24, stick: -1.32, bucket: -0.95, slew: -0.22 },
        load:  { boom: 0.88, stick: -1.02, bucket: -0.32, slew: 0.48 }
      };

      const targetState = { ...postures.reach };
      const curState = { ...postures.reach };
      let activePosture = 'reach';

      const pinBoom = document.getElementById('pinBoomJoint');
      const pinBucket = document.getElementById('pinBucketTip');
      const pinCab = document.getElementById('pinCabSpot');
      const pinSlew = document.getElementById('pinSlewRing');
      const yawOut = document.getElementById('heroTelemetryYaw');
      const boomOut = document.getElementById('heroTelemetryBoom');

      const placePin = (el, pt) => {
        if (!el) return;
        if (!pt || !pt.visible) { el.style.opacity = '0'; return; }
        el.style.opacity = '1';
        el.style.transform = `translate3d(${Math.round(pt.x)}px, ${Math.round(pt.y)}px, 0) translate(-50%, -120%)`;
      };

      const stage = new WebGLStage(canvas, {
        initialYaw: 0.62,
        initialPitch: 0.34,
        initialZoom: 7.55,
        center: [0.95, 1.05, 0],
        orbitSpeed: 0.16,
        onUnsupported: (c) => {
          c.parentElement.innerHTML = `<div style="display:grid;place-items:center;height:100%;padding:2rem;text-align:center;"><span class="spec-badge">3D HARDWARE CONTEXT UNAVAILABLE</span><p style="margin-top:0.75rem;">Interactive 3D excavator requires WebGL graphics context.</p></div>`;
        },
        onRender: (st) => {
          const scrollFrac = Math.min(window.scrollY / 650, 1);
          const idleSway = Math.sin(st.time * 0.9) * 0.06;

          curState.boom += (targetState.boom + scrollFrac * 0.36 + idleSway - curState.boom) * 0.08;
          curState.stick += (targetState.stick + scrollFrac * 0.24 - curState.stick) * 0.08;
          curState.bucket += (targetState.bucket - scrollFrac * 0.35 + idleSway * 1.4 - curState.bucket) * 0.08;
          curState.slew += (targetState.slew + scrollFrac * 0.42 - curState.slew) * 0.08;

          const pins = window.EquipLease.Models3D.drawExcavator(st, curState);
          if (pins) {
            placePin(pinBoom, st.projectToScreen(pins.boomPin));
            placePin(pinBucket, st.projectToScreen(pins.bucketPin));
            placePin(pinCab, st.projectToScreen(pins.cabPin));
            placePin(pinSlew, st.projectToScreen(pins.slewPin));
          }

          if (yawOut) yawOut.textContent = `SLEW ${(curState.slew * 57.3).toFixed(0)}°`;
          if (boomOut) boomOut.textContent = `BOOM ${(curState.boom * 57.3).toFixed(0)}°`;
        }
      });

      // Posture Buttons
      document.querySelectorAll('[data-excav-posture]').forEach(btn => {
        btn.addEventListener('click', () => {
          activePosture = btn.dataset.excavPosture;
          Object.assign(targetState, postures[activePosture] || postures.reach);
          document.querySelectorAll('[data-excav-posture]').forEach(b => b.classList.toggle('is-active', b === btn));
        });
      });

      // X-Ray Blueprint Shader Toggle
      const xrayBtn = document.getElementById('heroXrayBtn');
      xrayBtn?.addEventListener('click', () => {
        stage.wireframe = !stage.wireframe;
        xrayBtn.classList.toggle('is-active', stage.wireframe);
      });

      // Auto-Orbit Toggle
      const orbitBtn = document.getElementById('heroOrbitBtn');
      orbitBtn?.addEventListener('click', () => {
        stage.autoOrbit = !stage.autoOrbit;
        orbitBtn.classList.toggle('is-active', stage.autoOrbit);
      });
    },

    /* Mount Context-Specific WebGL Scenes on All Major Pages */
    mountScene(canvas, sceneName, extra = {}) {
      if (!canvas || !window.EquipLease.WebGL3D || !window.EquipLease.Models3D) return null;
      const { WebGLStage } = window.EquipLease.WebGL3D;
      const { Models3D } = window.EquipLease;

      const stageState = { boom: extra.boom, rpm: extra.rpm ?? 1.0, bars: extra.bars };

      const stage = new WebGLStage(canvas, {
        initialYaw: extra.yaw ?? 0.62,
        initialPitch: extra.pitch ?? 0.34,
        initialZoom: extra.zoom ?? 6.8,
        center: extra.center ?? (sceneName === 'excavator' ? [0.95, 1.05, 0] : [0.1, 1.1, 0]),
        orbitSpeed: extra.orbitSpeed ?? 0.22,
        enableWheelZoom: Boolean(extra.enableWheelZoom),
        onRender: (st) => {
          if (sceneName === 'excavator') Models3D.drawExcavator(st, stageState);
          else if (sceneName === 'crane') Models3D.drawCrane(st, stageState);
          else if (sceneName === 'forklift') Models3D.drawForklift(st, stageState);
          else if (sceneName === 'cnc') Models3D.drawCNC(st, stageState);
          else if (sceneName === 'gears') Models3D.drawGears(st, stageState);
          else if (sceneName === 'globe') Models3D.drawGlobe(st, stageState);
          else Models3D.drawCluster(st, stageState);
        }
      });

      stage._sceneState = stageState;
      return stage;
    },

    initContextWebGLScenes() {
      document.querySelectorAll('[data-webgl-scene]').forEach((canvas) => {
        const type = canvas.dataset.webglScene;
        const barsRaw = canvas.dataset.webglBars;
        const bars = barsRaw ? barsRaw.split(',').map(Number) : undefined;
        const st = this.mountScene(canvas, type, { bars, zoom: Number(canvas.dataset.webglZoom || 5.4) });
        if (canvas.dataset.webglXray === 'true' && st) st.wireframe = true;
      });
    }
  };

  window.EquipLease = window.EquipLease || {};
  window.EquipLease.Motion3D = Motion3D;
})();
