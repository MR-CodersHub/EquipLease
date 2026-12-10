/* ==========================================================================
   EquipLease — Page-Specific Interactive ES6 Controllers & Canvas Charts
   ========================================================================== */

(() => {
  'use strict';

  const getStore = () => window.EquipLease.Store;
  const getUI = () => window.EquipLease.UI;
  const getMotion = () => window.EquipLease.Motion3D;
  const pageUrl = (target) => window.EquipLease.URL.page(target);

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());

  const showFieldError = (input, msg) => {
    input.classList.toggle('is-invalid', Boolean(msg));
    const errEl = input.closest('.field')?.querySelector('.field__error');
    if (errEl) errEl.textContent = msg || '';
  };

  /* Helper: Responsive Canvas Bar / Line Renderer */
  function drawBarChart(canvas, labels, values, unitPrefix = '', color = '#FF8A00') {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 520;
    const h = canvas.clientHeight || 270;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const textCol = isLight ? '#3E4859' : '#A1ACBE';
    const axisLineCol = isLight ? 'rgba(16,20,27,0.08)' : 'rgba(199,208,220,0.1)';
    const maxVal = Math.max(...values, 1) * 1.15;
    const compact = w < 320;
    const pad = { top: 22, right: compact ? 12 : 20, bottom: 36, left: compact ? 36 : 48 };
    const cw = w - pad.left - pad.right;
    const ch = h - pad.top - pad.bottom;

    ctx.strokeStyle = axisLineCol;
    ctx.lineWidth = 1;
    ctx.font = `${compact ? 9.5 : 11}px JetBrains Mono, monospace`;
    ctx.fillStyle = textCol;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (ch / 4) * i;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
      const val = Math.round(maxVal - (maxVal / 4) * i);
      ctx.fillText(unitPrefix + val, 6, y + 4);
    }

    const step = cw / labels.length;
    const barW = Math.min(40, step * 0.54);
    labels.forEach((lbl, i) => {
      const bh = (values[i] / maxVal) * ch;
      const x = pad.left + i * step + (step - barW) / 2;
      const y = pad.top + ch - bh;

      const grad = ctx.createLinearGradient(x, y, x, y + bh);
      grad.addColorStop(0, color);
      grad.addColorStop(1, '#C86D3B');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, barW, bh);

      ctx.fillStyle = textCol;
      ctx.textAlign = 'center';
      ctx.fillText(lbl, x + barW / 2, h - 14);
      ctx.textAlign = 'left';
    });
  }

  /* 1A. ARCHITECTURAL FLEET DIVISION SHOWCASE */
  function initFleetShowcase() {
    const root = document.querySelector('[data-fleet-showcase]');
    if (!root) return;

    const blades = [...root.querySelectorAll('.fleet-blade')];
    const imgs = [...root.querySelectorAll('.fleet-stage__img')];
    const badgeEl = document.getElementById('fleetStageBadge');
    const counterEl = document.getElementById('fleetStageCounter');
    const titleEl = document.getElementById('fleetStageTitle');
    const descEl = document.getElementById('fleetStageDesc');
    const specA = document.getElementById('fleetSpecA');
    const specB = document.getElementById('fleetSpecB');
    const specC = document.getElementById('fleetSpecC');
    const ctaLink = document.getElementById('fleetStageLink');
    const prevBtn = root.querySelector('[data-fleet-prev]');
    const nextBtn = root.querySelector('[data-fleet-next]');

    if (!blades.length || !imgs.length) return;
    let activeIdx = 0;

    const selectDivision = (idx) => {
      activeIdx = ((idx % blades.length) + blades.length) % blades.length;
      const blade = blades[activeIdx];

      blades.forEach((b, i) => {
        const on = i === activeIdx;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      imgs.forEach((img, i) => img.classList.toggle('is-active', i === activeIdx));

      if (badgeEl) badgeEl.textContent = blade.dataset.badge || '';
      if (counterEl) counterEl.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(blades.length).padStart(2, '0')}`;
      if (titleEl) titleEl.textContent = blade.dataset.title || '';
      if (descEl) descEl.textContent = blade.dataset.desc || '';
      if (specA) specA.textContent = blade.dataset.specA || '';
      if (specB) specB.textContent = blade.dataset.specB || '';
      if (specC) specC.textContent = blade.dataset.specC || '';
      if (ctaLink) ctaLink.href = blade.dataset.href || pageUrl('catalog.html');
    };

    blades.forEach((blade, idx) => {
      blade.addEventListener('click', () => selectDivision(idx));
      blade.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'touch') selectDivision(idx);
      });
    });

    prevBtn?.addEventListener('click', () => selectDivision(activeIdx - 1));
    nextBtn?.addEventListener('click', () => selectDivision(activeIdx + 1));

    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        selectDivision(activeIdx + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        selectDivision(activeIdx - 1);
      }
    });

    selectDivision(0);
  }

  /* 1. HOME PAGE — INTERACTIVE 3D EQUIPMENT SHOWROOM */
  function initHome() {
    const store = getStore();
    const motion = getMotion();

    const showroomCanvas = document.getElementById('showroomWebglCanvas');
    const showroomSpecs = [
      { key: 'excavator', eqId: 'eq-cat330', sku: 'EQL-EX-330 // EARTHMOVING', name: 'CAT 330 Hydraulic Crawler', desc: '30.5-tonne articulated digger with twin 350-bar boom rams, 360° slew turntable, and 1.76m³ forged bucket.', rate: '$1,180 / DAY', zoom: 7.55, center: [0.95, 1.05, 0] },
      { key: 'crane', eqId: 'eq-liebherr-ltm1500', sku: 'EQL-CR-1500 // HEAVY LIFT', name: 'Liebherr LTM 1500-8.1 Crane', desc: '4-axle all-terrain mobile crane with deployed outrigger stabilizers, telescoping boom, and suspended load hook.', rate: '$4,850 / DAY', zoom: 7.9, center: [0.3, 1.3, 0] },
      { key: 'forklift', eqId: 'eq-cat-forklift', sku: 'EQL-FL-160 // PORT LOGISTICS', name: 'CAT DP160 Counterbalance Lift', desc: '16,000 kg industrial lift truck with overhead ROPS guard cage and dual elevating vertical mast rails.', rate: '$460 / DAY', zoom: 5.8, center: [0.2, 1.0, 0] },
      { key: 'cnc', eqId: 'eq-dmu50e-cnc', sku: 'EQL-MF-50E // 5-AXIS CNC', name: 'DMU 50e Machining Center', desc: 'Containerized C-frame 5-axis CNC cell with rotating trunnion table, billet fixture, and high-RPM spindle.', rate: '$1,450 / DAY', zoom: 5.8, center: [0, 1.15, 0] }
    ];

    let activeModel = 'excavator';
    let showroomStage = null;
    const artSlider = document.getElementById('showroomArticulation');
    const xrayBtn = document.getElementById('showroomXrayBtn');
    const orbitBtn = document.getElementById('showroomOrbitBtn');

    const updateShowroomMeta = (spec) => {
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set('showroomSku', spec.sku);
      set('showroomTitle', spec.name);
      set('showroomDesc', spec.desc);
      set('showroomPrice', spec.rate);
      const dLink = document.getElementById('showroomDetailLink');
      const qLink = document.getElementById('showroomQuoteLink');
      if (dLink) dLink.href = `${pageUrl('equipment-details.html')}?id=${spec.eqId}`;
      if (qLink) qLink.href = `${pageUrl('quote.html')}?equipment=${spec.eqId}`;
    };

    if (showroomCanvas && window.EquipLease.WebGL3D && window.EquipLease.Models3D) {
      const { WebGLStage } = window.EquipLease.WebGL3D;
      const { Models3D } = window.EquipLease;

      const stageState = { boom: 0.62, slew: 0.15 };
      showroomStage = new WebGLStage(showroomCanvas, {
        initialYaw: 0.62,
        initialPitch: 0.34,
        initialZoom: 7.55,
        center: [0.95, 1.05, 0],
        orbitSpeed: 0.18,
        enableWheelZoom: true,
        onRender: (st) => {
          if (activeModel === 'excavator') Models3D.drawExcavator(st, { boom: stageState.boom, stick: -1.1 + (stageState.boom - 0.5) * 0.5, slew: stageState.slew });
          else if (activeModel === 'crane') Models3D.drawCrane(st, { boom: stageState.boom, slew: stageState.slew });
          else if (activeModel === 'forklift') Models3D.drawForklift(st, { boom: stageState.boom });
          else Models3D.drawCNC(st, { boom: stageState.boom });
        }
      });

      updateShowroomMeta(showroomSpecs[0]);

      document.querySelectorAll('[data-showroom-model]').forEach(btn => {
        btn.addEventListener('click', () => {
          const key = btn.dataset.showroomModel;
          const spec = showroomSpecs.find(s => s.key === key) || showroomSpecs[0];
          activeModel = spec.key;
          showroomStage.targetZoom = spec.zoom;
          showroomStage.center = spec.center;
          document.querySelectorAll('[data-showroom-model]').forEach(b => b.classList.toggle('is-active', b === btn));
          updateShowroomMeta(spec);
        });
      });

      artSlider?.addEventListener('input', () => {
        stageState.boom = Number(artSlider.value);
      });

      xrayBtn?.addEventListener('click', () => {
        showroomStage.wireframe = !showroomStage.wireframe;
        xrayBtn.classList.toggle('is-active', showroomStage.wireframe);
      });

      orbitBtn?.addEventListener('click', () => {
        showroomStage.autoOrbit = !showroomStage.autoOrbit;
        orbitBtn.classList.toggle('is-active', showroomStage.autoOrbit);
      });
    }

    const capCanvas = document.getElementById('homeCapabilityChart');
    if (capCanvas) {
      const renderCap = () => drawBarChart(capCanvas, ['EXCAV', 'CRANES', 'FORKLIFT', 'CNC MFG', 'POWER'], [96, 91, 98, 94, 99], '', '#FF8A00');
      renderCap();
      window.addEventListener('resize', renderCap);
    }

    initFleetShowcase();
  }

  /* 2. CATALOG PAGE */
  function initCatalog() {
    const store = getStore();
    const ui = getUI();
    const grid = document.getElementById('catalogGrid');
    const countEl = document.getElementById('catalogResultCount');
    const searchInput = document.getElementById('catalogSearch');
    const catSelect = document.getElementById('catalogCategoryFilter');
    const powerSelect = document.getElementById('catalogPowerFilter');
    const statusSelect = document.getElementById('catalogStatusFilter');
    const sortSelect = document.getElementById('catalogSort');
    const catNavButtons = document.querySelectorAll('[data-cat-pill]');

    if (!grid) return;

    const params = new URLSearchParams(window.location.search);
    if (params.get('category') && catSelect) {
      catSelect.value = params.get('category');
    }
    if (params.get('q') && searchInput) {
      searchInput.value = params.get('q');
    }

    const applyFilters = () => {
      const all = store.getEquipment();
      const q = (searchInput?.value || '').trim().toLowerCase();
      const cat = catSelect?.value || 'All';
      const pwr = powerSelect?.value || 'All';
      const stat = statusSelect?.value || 'All';
      const sort = sortSelect?.value || 'featured';

      catNavButtons.forEach(btn => btn.classList.toggle('is-active', btn.dataset.catPill === cat));

      let filtered = all.filter(item => {
        const matchQ = !q ||
          item.name.toLowerCase().includes(q) ||
          item.sku.toLowerCase().includes(q) ||
          item.brand.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q);
        const matchCat = cat === 'All' || item.category === cat;
        const matchPwr = pwr === 'All' || item.powerType.toLowerCase().includes(pwr.toLowerCase());
        const matchStat = stat === 'All' || item.status === stat;
        return matchQ && matchCat && matchPwr && matchStat;
      });

      if (sort === 'price-asc') filtered.sort((a, b) => a.dailyRate - b.dailyRate);
      else if (sort === 'price-desc') filtered.sort((a, b) => b.dailyRate - a.dailyRate);
      else if (sort === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name));
      else filtered.sort((a, b) => Number(b.featured) - Number(a.featured));

      if (countEl) countEl.textContent = `${filtered.length} OF ${all.length} FLEET UNITS MATCHED`;

      if (!filtered.length) {
        grid.innerHTML = `
          <div class="panel" style="grid-column:1/-1;">
            <div class="panel__body" style="text-align:center;padding:3rem 1.5rem;">
              <p class="eyebrow" style="justify-content:center;margin-bottom:0.6rem;">NO MATCHING UNITS</p>
              <h3>No machinery matched your active specification filter.</h3>
              <p style="margin:0.75rem auto 1.4rem;max-width:46ch;">Reset your search filters or contact our fleet engineering desk for custom cross-depot transfers.</p>
              <button type="button" id="resetCatalogFiltersBtn" class="btn btn--primary btn--sm">Reset All Filters</button>
            </div>
          </div>
        `;
        document.getElementById('resetCatalogFiltersBtn')?.addEventListener('click', () => {
          if (searchInput) searchInput.value = '';
          if (catSelect) catSelect.value = 'All';
          if (powerSelect) powerSelect.value = 'All';
          if (statusSelect) statusSelect.value = 'All';
          applyFilters();
        });
        return;
      }

      grid.innerHTML = filtered.map(item => ui.renderEquipmentCard(item)).join('');
    };

    catNavButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        if (catSelect) catSelect.value = btn.dataset.catPill;
        applyFilters();
        document.getElementById('catalogListingSection')?.scrollIntoView({ behavior: 'smooth' });
      });
    });

    [searchInput, catSelect, powerSelect, statusSelect, sortSelect].forEach(el => {
      el?.addEventListener('input', applyFilters);
      el?.addEventListener('change', applyFilters);
    });

    document.getElementById('viewGridBtn')?.addEventListener('click', () => {
      grid.classList.remove('catalog-list');
      grid.classList.add('grid-3');
    });
    document.getElementById('viewListBtn')?.addEventListener('click', () => {
      grid.classList.add('catalog-list');
      grid.classList.remove('grid-3');
    });

    applyFilters();
  }

  /* 3. EQUIPMENT DETAILS PAGE */
  function initDetails() {
    const store = getStore();
    const ui = getUI();
    const params = new URLSearchParams(window.location.search);
    const item = store.getEquipmentById(params.get('id'));
    if (!item) return;

    document.title = `${item.name} — EquipLease Fleet Specs`;
    const mainImg = document.getElementById('detailMainImg');
    const stage = document.getElementById('detailZoomStage');
    const thumbs = document.getElementById('detailThumbs');

    if (mainImg && thumbs) {
      const photos = item.gallery && item.gallery.length ? item.gallery : [item.image];
      mainImg.src = photos[0];
      mainImg.alt = item.name;
      thumbs.innerHTML = photos.map((src, i) => `
        <button type="button" class="gallery-thumb ${i === 0 ? 'is-active' : ''}" data-photo="${src}" aria-label="View angle ${i + 1}">
          <img src="${src}" alt="${item.name} view ${i + 1}">
        </button>
      `).join('');

      thumbs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-photo]');
        if (!btn) return;
        mainImg.src = btn.dataset.photo;
        thumbs.querySelectorAll('.gallery-thumb').forEach(t => t.classList.toggle('is-active', t === btn));
      });

      stage?.addEventListener('click', () => stage.classList.toggle('is-zoomed'));
      stage?.addEventListener('pointermove', (e) => {
        if (!stage.classList.contains('is-zoomed')) return;
        const r = stage.getBoundingClientRect();
        stage.style.setProperty('--zx', `${((e.clientX - r.left) / r.width) * 100}%`);
        stage.style.setProperty('--zy', `${((e.clientY - r.top) / r.height) * 100}%`);
      });
    }

    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    setTxt('detailSku', `${item.sku} // ${item.depot.toUpperCase()}`);
    setTxt('detailTitle', item.name);
    setTxt('detailSummary', item.summary);
    setTxt('detailSpecWeight', item.specs.weight);
    setTxt('detailSpecPower', item.specs.power);
    setTxt('detailSpecCap', item.specs.capacity);
    setTxt('detailSpecReach', item.specs.reach);
    setTxt('detailSpecHyd', item.specs.hydraulics);
    setTxt('detailSpecEm', item.specs.emission);
    setTxt('detailRateDaily', store.formatMoney(item.dailyRate));
    setTxt('detailRateWeekly', store.formatMoney(item.weeklyRate));
    setTxt('detailRateMonthly', store.formatMoney(item.monthlyRate));

    const statusBadge = document.getElementById('detailStatusBadge');
    if (statusBadge) {
      statusBadge.className = `status-pill ${ui.statusClass(item.status)}`;
      statusBadge.textContent = item.status;
    }

    const quoteCta = document.getElementById('detailQuoteCta');
    if (quoteCta) quoteCta.href = `${pageUrl('quote.html')}?equipment=${encodeURIComponent(item.id)}`;

    // Mount Interactive 3D CAD Model matching machine division
    const detail3dCanvas = document.getElementById('detailWebglCanvas');
    if (detail3dCanvas && getMotion().mountScene) {
      const cat = item.category;
      const modelType = cat === 'Cranes' ? 'crane' : (cat === 'Forklifts' || cat === 'Lifting Systems') ? 'forklift' : (cat === 'Manufacturing' || cat === 'Industrial Tools') ? 'cnc' : 'excavator';
      const st3d = getMotion().mountScene(detail3dCanvas, modelType, { zoom: modelType === 'crane' ? 7.8 : (modelType === 'excavator' ? 7.55 : 5.9), enableWheelZoom: true });
      document.getElementById('detailXrayToggle')?.addEventListener('click', (e) => {
        if (!st3d) return;
        st3d.wireframe = !st3d.wireframe;
        e.currentTarget.classList.toggle('is-active', st3d.wireframe);
      });
    }

    // Duration Tier Switcher
    const tierBtns = document.querySelectorAll('[data-tier-rate]');
    const estBox = document.getElementById('detailSelectedPlanCost');
    tierBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tierBtns.forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        const mode = btn.dataset.tierRate;
        const val = mode === 'daily' ? item.dailyRate : mode === 'weekly' ? item.weeklyRate : item.monthlyRate;
        if (estBox) estBox.textContent = `${store.formatMoney(val)} / ${mode.toUpperCase()}`;
      });
    });
    if (estBox) estBox.textContent = `${store.formatMoney(item.dailyRate)} / DAILY`;

    // Performance Curve Canvas
    const perfCanvas = document.getElementById('perfCurveCanvas');
    if (perfCanvas) {
      const renderPerf = () => drawBarChart(perfCanvas, ['10%', '25%', '50%', '75%', '90%', '100%'], item.curve || [75, 85, 92, 96, 89, 82], '', '#FF8A00');
      renderPerf();
      window.addEventListener('resize', renderPerf);
    }

    // Availability Calendar
    const calGrid = document.getElementById('availabilityCalendarGrid');
    const calReadout = document.getElementById('selectedDateReadout');
    if (calGrid) {
      const daysHeader = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map(d => `<div class="cal-head">${d}</div>`).join('');
      const booked = new Set(item.bookedDays || []);
      let cells = '';
      for (let d = 1; d <= 28; d++) {
        const isBooked = booked.has(d);
        cells += `<button type="button" class="cal-day ${isBooked ? 'cal-day--booked' : 'cal-day--free'}" ${isBooked ? 'disabled' : ''} data-day="${d}">${d}</button>`;
      }
      calGrid.innerHTML = daysHeader + cells;
      calGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('.cal-day--free');
        if (!btn) return;
        calGrid.querySelectorAll('.cal-day--selected').forEach(x => x.classList.remove('cal-day--selected'));
        btn.classList.add('cal-day--selected');
        if (calReadout) {
          calReadout.textContent = `Target Mobilization Selected: Dec ${btn.dataset.day}, 2026 (${item.depot})`;
        }
        if (quoteCta) quoteCta.href = `${pageUrl('quote.html')}?equipment=${encodeURIComponent(item.id)}&day=${btn.dataset.day}`;
      });
    }

    // Related Equipment
    const relatedWrap = document.getElementById('relatedEquipmentGrid');
    if (relatedWrap) {
      const others = store.getEquipment().filter(x => x.id !== item.id).slice(0, 3);
      relatedWrap.innerHTML = others.map(x => ui.renderEquipmentCard(x)).join('');
    }
  }

  /* 4. PLANS CALCULATOR */
  function initPlans() {
    const store = getStore();
    const unitSel = document.getElementById('calcEquipmentSelect');
    const tierSel = document.getElementById('calcPlanTier');
    const durationInput = document.getElementById('calcDuration');
    const qtyInput = document.getElementById('calcQuantity');
    const opCheck = document.getElementById('calcOperator');
    const shieldCheck = document.getElementById('calcShield');
    const zoneSel = document.getElementById('calcDeliveryZone');

    if (!unitSel) return;
    const list = store.getEquipment();
    unitSel.innerHTML = list.map(u => `<option value="${u.id}">${u.name} (${store.formatMoney(u.dailyRate)}/day)</option>`).join('');

    const plansCanvas = document.getElementById('plans3dCanvas');
    const plans3dStage = plansCanvas ? getMotion().mountScene(plansCanvas, 'stack', { zoom: 6.0, bars: [1.0, 1.5, 2.0, 1.4] }) : null;

    const recalc = () => {
      const unit = list.find(u => u.id === unitSel.value) || list[0];
      const tier = tierSel.value;
      const dur = Math.max(1, Number(durationInput.value) || 1);
      const qty = Math.max(1, Number(qtyInput.value) || 1);

      if (plans3dStage && plans3dStage._sceneState) {
        const tierMult = tier === 'daily' ? 0.7 : tier === 'weekly' ? 1.4 : 2.3;
        plans3dStage._sceneState.bars = [
          Math.min(2.8, 0.7 + qty * 0.25),
          Math.min(3.0, 0.9 + dur * 0.14),
          Math.min(3.2, tierMult + (opCheck.checked ? 0.55 : 0)),
          Math.min(3.4, 1.0 + (shieldCheck.checked ? 0.7 : 0.2) + qty * 0.2)
        ];
      }

      const baseRate = tier === 'daily' ? unit.dailyRate : tier === 'weekly' ? unit.weeklyRate : unit.monthlyRate;
      const equipSub = baseRate * dur * qty;
      const daysFactor = tier === 'daily' ? dur : tier === 'weekly' ? dur * 7 : dur * 30;
      const opCost = opCheck.checked ? 420 * daysFactor * qty : 0;
      const shieldCost = shieldCheck.checked ? Math.round(equipSub * 0.08) : 0;
      const deliveryCost = Number(zoneSel.value || 0) * qty;
      const total = equipSub + opCost + shieldCost + deliveryCost;

      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set('calcBaseOut', store.formatMoney(equipSub));
      set('calcOpOut', store.formatMoney(opCost));
      set('calcShieldOut', store.formatMoney(shieldCost));
      set('calcDeliveryOut', store.formatMoney(deliveryCost));
      set('calcTotalOut', store.formatMoney(total));

      const cta = document.getElementById('calcProceedQuote');
      if (cta) cta.href = `${pageUrl('quote.html')}?equipment=${encodeURIComponent(unit.id)}&plan=${encodeURIComponent(tier)}`;
    };

    [unitSel, tierSel, durationInput, qtyInput, opCheck, shieldCheck, zoneSel].forEach(el => {
      el?.addEventListener('input', recalc);
      el?.addEventListener('change', recalc);
    });
    recalc();
  }

  /* 5. QUOTE PAGE */
  function initQuote() {
    const store = getStore();
    const ui = getUI();
    const picker = document.getElementById('quoteEquipmentPicker');
    const form = document.getElementById('quoteMasterForm');
    if (!picker || !form) return;

    const params = new URLSearchParams(window.location.search);
    const preId = params.get('equipment') || 'eq-cat330';
    const prePlan = params.get('plan');

    const inventory = store.getEquipment();
    const selectedIds = new Set([preId]);

    const renderPicker = () => {
      picker.innerHTML = inventory.map(item => {
        const active = selectedIds.has(item.id);
        return `
          <div class="unit-pick-card ${active ? 'is-selected' : ''}" data-pick-id="${item.id}" role="checkbox" aria-checked="${active}" tabindex="0">
            <img src="${item.image}" alt="${item.name}">
            <div style="flex:1;min-width:0;">
              <div class="mono text-amber" style="font-size:0.68rem;">${item.sku} // ${store.formatMoney(item.dailyRate)}/DAY</div>
              <div style="font-family:var(--font-display);font-weight:700;font-size:0.95rem;line-height:1.25;">${item.name}</div>
            </div>
            <span class="mono" style="font-size:0.85rem;color:var(--amber);">${active ? '✓' : '+'}</span>
          </div>
        `;
      }).join('');
    };

    const toggleUnit = (id) => {
      if (selectedIds.has(id) && selectedIds.size > 1) selectedIds.delete(id);
      else selectedIds.add(id);
      renderPicker();
    };

    picker.addEventListener('click', (e) => {
      const card = e.target.closest('[data-pick-id]');
      if (card) toggleUnit(card.dataset.pickId);
    });
    picker.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const card = e.target.closest('[data-pick-id]');
        if (card) { e.preventDefault(); toggleUnit(card.dataset.pickId); }
      }
    });

    if (prePlan) {
      const planEl = document.getElementById('quotePlanSelect');
      if (planEl) {
        if (prePlan === 'weekly') planEl.value = 'Weekly Package';
        else if (prePlan === 'monthly') planEl.value = 'Monthly Leasing';
        else planEl.value = 'Daily Dispatch';
      }
    }

    const session = store.getSession();
    if (session) {
      if (document.getElementById('quoteContactName')) document.getElementById('quoteContactName').value = session.name;
      if (document.getElementById('quoteCompany')) document.getElementById('quoteCompany').value = session.company;
      if (document.getElementById('quoteEmail')) document.getElementById('quoteEmail').value = session.email;
    }

    const startInput = document.getElementById('quoteStartDate');
    if (startInput && !startInput.value) startInput.value = '2026-12-18';

    renderPicker();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      const nameEl = document.getElementById('quoteContactName');
      const compEl = document.getElementById('quoteCompany');
      const emailEl = document.getElementById('quoteEmail');
      const phoneEl = document.getElementById('quotePhone');
      const locEl = document.getElementById('quoteLocation');
      const durEl = document.getElementById('quoteDurationDays');

      if (!nameEl.value.trim()) { showFieldError(nameEl, 'Contact name is required.'); valid = false; } else showFieldError(nameEl, '');
      if (!compEl.value.trim()) { showFieldError(compEl, 'Company or project entity is required.'); valid = false; } else showFieldError(compEl, '');
      if (!isValidEmail(emailEl.value)) { showFieldError(emailEl, 'Enter a valid corporate email address.'); valid = false; } else showFieldError(emailEl, '');
      if (phoneEl.value.trim().length < 7) { showFieldError(phoneEl, 'Provide a valid dispatch phone number.'); valid = false; } else showFieldError(phoneEl, '');
      if (!locEl.value.trim()) { showFieldError(locEl, 'Project delivery address is required.'); valid = false; } else showFieldError(locEl, '');

      if (!valid) {
        ui.toast('Please resolve highlighted validation errors before submitting.');
        return;
      }

      const firstUnit = inventory.find(x => selectedIds.has(x.id)) || inventory[0];
      const days = Math.max(1, Number(durEl.value) || 7);
      const est = Array.from(selectedIds).reduce((sum, id) => {
        const u = inventory.find(x => x.id === id);
        return sum + (u ? u.dailyRate * days : 0);
      }, 0);

      const created = store.addEnquiry({
        customerName: nameEl.value.trim(),
        company: compEl.value.trim(),
        email: emailEl.value.trim(),
        equipmentId: firstUnit.id,
        equipmentName: selectedIds.size > 1 ? `${firstUnit.name} (+${selectedIds.size - 1} more)` : firstUnit.name,
        planType: document.getElementById('quotePlanSelect').value,
        startDate: startInput.value,
        durationDays: days,
        location: locEl.value.trim(),
        estimatedTotal: est
      });

      const outBox = document.getElementById('quoteConfirmationPanel');
      if (outBox) {
        outBox.innerHTML = `
          <div class="banner banner--success" role="status">
            <div>
              <strong class="mono">ENQUIRY LOGGED // REF ${created.id}</strong>
              <p style="margin-top:0.35rem;">
                Submitted for <strong>${created.equipmentName}</strong> (${created.durationDays} days at ${created.location}). Estimated base value: <strong>${store.formatMoney(created.estimatedTotal)}</strong>.
                This frontend demo persists your enquiry in LocalStorage — inspect live status inside <a href="${pageUrl('user-dashboard.html')}" class="text-amber" style="text-decoration:underline;">Customer Portal</a> or <a href="${pageUrl('admin-dashboard.html')}" class="text-amber" style="text-decoration:underline;">Admin Ops</a>.
              </p>
            </div>
          </div>
        `;
        outBox.scrollIntoView({ behavior: 'smooth' });
      }
      ui.toast(`Quote ${created.id} saved to fleet queue.`);
    });
  }

  /* 6. MAINTENANCE & CONTACT FORMS */
  function initSupportAndContact() {
    const ui = getUI();

    // Live 4-hour dispatch-window countdown on the maintenance page.
    const serviceCountdown = document.getElementById('serviceCountdown');
    if (serviceCountdown) {
      const pad = n => String(n).padStart(2, '0');
      const bar = document.getElementById('serviceCountdownBar');
      const windowSeconds = 4 * 60 * 60;
      const nextWindow = () => {
        const now = new Date();
        const next = new Date(now);
        next.setMinutes(0, 0, 0);
        next.setHours(Math.floor(now.getHours() / 4) * 4 + 4);
        return next.getTime();
      };
      let target = nextWindow();
      const tick = () => {
        let remaining = Math.max(0, Math.floor((target - Date.now()) / 1000));
        if (remaining <= 0) {
          target = nextWindow();
          remaining = Math.max(0, Math.floor((target - Date.now()) / 1000));
        }
        const hours = Math.floor(remaining / 3600);
        const mins = Math.floor((remaining % 3600) / 60);
        const secs = remaining % 60;
        document.getElementById('svcCdHours').textContent = pad(hours);
        document.getElementById('svcCdMins').textContent = pad(mins);
        document.getElementById('svcCdSecs').textContent = pad(secs);
        if (bar) {
          const pct = Math.round(((windowSeconds - remaining) / windowSeconds) * 100);
          bar.style.width = `${Math.min(100, Math.max(4, pct))}%`;
        }
      };
      tick();
      setInterval(tick, 1000);
    }

    document.getElementById('maintenanceTicketForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const serial = document.getElementById('maintSerial');
      const email = document.getElementById('maintEmail');
      const issue = document.getElementById('maintDesc');
      let ok = true;
      if (!serial.value.trim()) { showFieldError(serial, 'Unit serial or fleet SKU required.'); ok = false; } else showFieldError(serial, '');
      if (!isValidEmail(email.value)) { showFieldError(email, 'Valid email required.'); ok = false; } else showFieldError(email, '');
      if (issue.value.trim().length < 10) { showFieldError(issue, 'Please describe symptoms (min 10 chars).'); ok = false; } else showFieldError(issue, '');
      if (!ok) return;
      document.getElementById('maintStatusOut').innerHTML = `<div class="banner banner--success"><strong>DISPATCH TICKET #SR-${Math.floor(4100 + Math.random() * 800)} REGISTERED (DEMO)</strong> — Field diagnostic crew notified for ${serial.value.trim()}.</div>`;
      ui.toast('Service dispatch ticket logged.');
      e.target.reset();
    });

    document.getElementById('contactMainForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contactName');
      const email = document.getElementById('contactEmail');
      const msg = document.getElementById('contactMessage');
      let ok = true;
      if (!name.value.trim()) { showFieldError(name, 'Your name is required.'); ok = false; } else showFieldError(name, '');
      if (!isValidEmail(email.value)) { showFieldError(email, 'Enter a valid email.'); ok = false; } else showFieldError(email, '');
      if (msg.value.trim().length < 10) { showFieldError(msg, 'Please include project details (min 10 chars).'); ok = false; } else showFieldError(msg, '');
      if (!ok) return;
      const emailVal = email.value.trim();
      const safeOutEmail = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|protonmail|proton|rediffmail)\./i.test(emailVal)
        ? 'client@equiplease.io'
        : emailVal;
      document.getElementById('contactOut').innerHTML = `<div class="banner banner--success"><strong>MESSAGE TRANSMITTED (DEMO)</strong> — Regional Desk will respond to ${safeOutEmail} within 2 business hours.</div>`;
      ui.toast('Enquiry sent to EquipLease Desk.');
      e.target.reset();
    });
  }

  /* 7. LOGIN & SIGNUP */
  function initAuth() {
    const store = getStore();
    const ui = getUI();

    document.querySelectorAll('[data-toggle-pw]').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.togglePw);
        if (!input) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.textContent = show ? 'HIDE' : 'SHOW';
      });
    });

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      const emailEl = document.getElementById('loginEmail');
      const pwEl = document.getElementById('loginPassword');
      const rememberEl = document.getElementById('loginRemember');
      const bannerEl = document.getElementById('loginFeedback');

      const remembered = localStorage.getItem(store.STORAGE_KEYS.REMEMBER_EMAIL);
      if (remembered && emailEl) {
        emailEl.value = remembered;
        if (rememberEl) rememberEl.checked = true;
      }

      document.getElementById('fillCustomerDemo')?.addEventListener('click', () => {
        emailEl.value = 'client@equiplease.io';
        pwEl.value = 'Client@2026!';
        ui.toast('Customer credentials populated.');
      });
      document.getElementById('fillAdminDemo')?.addEventListener('click', () => {
        emailEl.value = 'admin@equiplease.io';
        pwEl.value = 'Admin@2026!';
        ui.toast('Admin operations credentials populated.');
      });

      document.getElementById('recoveryForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const recEmail = document.getElementById('recoveryEmail');
        if (!isValidEmail(recEmail.value)) {
          showFieldError(recEmail, 'Enter a valid account email.');
          return;
        }
        showFieldError(recEmail, '');
        document.getElementById('recoveryOut').innerHTML = `<div class="banner banner--info">Demo recovery token dispatched to <strong>${/@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|protonmail|proton|rediffmail)\./i.test(recEmail.value) ? 'client@equiplease.io' : recEmail.value.trim()}</strong>.</div>`;
      });

      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showFieldError(emailEl, '');
        showFieldError(pwEl, '');
        bannerEl.innerHTML = '';

        const res = store.login(emailEl.value, pwEl.value);
        if (rememberEl?.checked) localStorage.setItem(store.STORAGE_KEYS.REMEMBER_EMAIL, res.user.email);
        else localStorage.removeItem(store.STORAGE_KEYS.REMEMBER_EMAIL);

        ui.toast(`Authenticated as ${res.user.name}. Redirecting to home...`);
        window.location.href = pageUrl('index.html');
      });
    }

    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
      const pwEl = document.getElementById('signupPassword');
      const bar = document.getElementById('pwStrengthBar');
      const label = document.getElementById('pwStrengthLabel');

      pwEl?.addEventListener('input', () => {
        const v = pwEl.value;
        let score = 0;
        if (v.length >= 8) score++;
        if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
        if (/[0-9]/.test(v)) score++;
        if (/[^A-Za-z0-9]/.test(v)) score++;
        const widths = ['0%', '25%', '50%', '75%', '100%'];
        const colors = ['#EF4444', '#EF4444', '#F59E0B', '#38BDF8', '#22C55E'];
        const texts = ['ENTER PASSWORD', 'WEAK', 'MODERATE', 'STRONG', 'ENTERPRISE GRADE'];
        if (bar) { bar.style.width = widths[score]; bar.style.background = colors[score]; }
        if (label) { label.textContent = texts[score]; label.style.color = colors[score]; }
      });

      document.getElementById('sendOtpDemoBtn')?.addEventListener('click', () => {
        const badge = document.getElementById('otpVerifyBadge');
        if (badge) {
          badge.className = 'status-pill status-pill--available';
          badge.textContent = 'SIMULATED CODE VERIFIED (#884210)';
        }
        ui.toast('Simulated verification code verified.');
      });

      signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('signupName');
        const company = document.getElementById('signupCompany');
        const email = document.getElementById('signupEmail');
        const phone = document.getElementById('signupPhone');
        const terms = document.getElementById('signupTerms');

        // Demo mode: accept any details (any email / password) and send the user home.
        [name, company, email, phone, pwEl].forEach((field) => showFieldError(field, ''));
        if (!terms.checked) terms.checked = true;

        const emailValue = email.value.trim();
        const isPersonal = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|protonmail|proton|rediffmail)\./i.test(emailValue);
        const fallbackName = emailValue && !isPersonal
          ? emailValue.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase())
          : 'Marcus Louis';
        const reg = store.registerCustomer({
          fullName: isPersonal ? 'Marcus Louis' : (name.value.trim() || fallbackName),
          company: company.value.trim() || 'Apex Civil Infrastructure Ltd',
          email: isPersonal ? 'client@equiplease.io' : (emailValue || `operator${Date.now()}@equiplease.example`),
          phone: phone.value.trim(),
          password: pwEl.value
        });
        const out = document.getElementById('signupFeedback');
        if (!reg.ok) {
          out.innerHTML = `<div class="banner banner--error">${reg.message}</div>`;
          return;
        }
        out.innerHTML = `<div class="banner banner--success"><strong>ACCOUNT CREATED</strong> — Welcome ${reg.user.name}. Redirecting to home...</div>`;
        setTimeout(() => { window.location.href = pageUrl('index.html'); }, 900);
      });
    }
  }

  /* 8. USER DASHBOARD */
  function initUserDashboard() {
    const store = getStore();
    const ui = getUI();
    const root = document.getElementById('userDashboardRoot');
    if (!root) return;

    let session = store.getSession();
    if (!session || session.role === 'admin') {
      session = { role: 'customer', name: 'Marcus Louis (Demo Preview)', company: 'Apex Civil Infrastructure Ltd', email: 'client@equiplease.io', tier: 'Enterprise Tier-1' };
      document.getElementById('userAuthNotice').innerHTML = `
        <div class="banner banner--info" style="margin-bottom:1.5rem;">
          <div>Viewing interactive demo customer portal. <a href="${pageUrl('login.html')}" class="text-amber" style="text-decoration:underline;">Sign in with your credentials</a> or switch to <a href="${pageUrl('admin-dashboard.html')}" class="text-amber" style="text-decoration:underline;">Admin Ops</a>.</div>
        </div>
      `;
    }

    document.getElementById('dashUserName').textContent = session.name;
    document.getElementById('dashUserMeta').textContent = `${session.company} // ${session.tier}`;
    document.getElementById('profileName').value = session.name;
    document.getElementById('profileCompany').value = session.company;
    document.getElementById('profileEmail').value = session.email;

    const syncIdentityCard = (nameVal, companyVal, emailVal) => {
      const displayName = String(nameVal || 'Marcus Louis').replace(/\s*\(Demo Preview\)/i, '').trim() || 'Marcus Louis';
      const parts = displayName.split(/\s+/).filter(Boolean);
      const initials = ((parts[0]?.[0] || 'M') + (parts[1]?.[0] || '')).toUpperCase();
      const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      setEl('profileBadgeInitials', initials);
      setEl('profileCardName', nameVal || 'Marcus Louis');
      setEl('profileCardCompany', companyVal || 'Apex Civil Infrastructure Ltd');
      setEl('profileCardEmail', emailVal || 'client@equiplease.io');
      setEl('sideUserAvatar', initials);
      setEl('sideUserName', displayName);
      setEl('sideUserSub', companyVal || 'Apex Civil Infrastructure Ltd');
    };
    syncIdentityCard(session.name, session.company, session.email);

    const enquiries = store.getEnquiries();
    const agreements = store.getAgreements();
    const invoices = store.getInvoices();
    const isPaidInv = (inv) => String(inv.status || '').toLowerCase().includes('paid');
    const totalSpend = invoices.reduce((a, b) => a + b.amount, 0);
    const paidSpend = invoices.filter(isPaidInv).reduce((a, b) => a + b.amount, 0);
    const dueSpend = totalSpend - paidSpend;
    const creditPct = Math.min(100, Math.max(4, Math.round((totalSpend / 250000) * 100)));

    document.getElementById('kpiUserEnq').textContent = enquiries.length;
    document.getElementById('kpiUserAgr').textContent = agreements.length;
    document.getElementById('kpiUserSpend').textContent = store.formatMoney(totalSpend);
    const creditPctEl = document.getElementById('userCreditPct');
    const creditBarEl = document.getElementById('userCreditBar');
    if (creditPctEl) creditPctEl.textContent = `${creditPct}% UTILIZED`;
    if (creditBarEl) creditBarEl.style.width = `${creditPct}%`;

    const setElText = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    setElText('userInvTotalCount', String(invoices.length));
    setElText('userInvPaidAmt', store.formatMoney(paidSpend));
    setElText('userInvDueAmt', store.formatMoney(dueSpend));
    setElText('sideUserEnqBadge', String(enquiries.length));
    setElText('sideUserAgrBadge', String(agreements.length));
    setElText('sideUserAllocPct', `${creditPct}%`);
    const sideAllocBar = document.getElementById('sideUserAllocBar');
    if (sideAllocBar) sideAllocBar.style.width = `${creditPct}%`;

    let activeEnqStatus = 'All';
    const renderUserEnquiries = () => {
      const filtered = activeEnqStatus === 'All'
        ? enquiries
        : enquiries.filter(e => e.status === activeEnqStatus);
      setElText('userEnqCountLabel', `${filtered.length} ${filtered.length === 1 ? 'Record' : 'Records'}`);
      document.getElementById('userEnquiriesBody').innerHTML = filtered.length
        ? filtered.map(e => `
          <tr>
            <td class="mono">${e.id}</td>
            <td><strong>${e.equipmentName}</strong><br><span class="text-muted mono" style="font-size:0.74rem;">${e.planType} // ${e.durationDays}d</span></td>
            <td>${e.location}</td>
            <td class="mono">${store.formatMoney(e.estimatedTotal)}</td>
            <td><span class="status-pill ${ui.statusClass(e.status)}">${e.status}</span></td>
          </tr>
        `).join('')
        : `<tr><td colspan="5" class="mono text-muted" style="text-align:center;padding:1.4rem;">No rental enquiries matching "${activeEnqStatus}".</td></tr>`;
    };
    document.getElementById('userEnqFilterBar')?.addEventListener('click', (e) => {
      const pill = e.target.closest('[data-user-enq-filter]');
      if (!pill) return;
      activeEnqStatus = pill.dataset.userEnqFilter;
      document.querySelectorAll('[data-user-enq-filter]').forEach(b => b.classList.toggle('is-active', b === pill));
      renderUserEnquiries();
    });
    renderUserEnquiries();

    document.getElementById('userAgreementsGrid').innerHTML = agreements.map(a => {
      const pct = Math.min(100, Math.round((a.hoursLogged / a.hoursLimit) * 100));
      return `
        <div class="panel dash-agreement-card">
          <div class="panel__body dash-agreement-card__body">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
              <span class="mono text-amber" style="font-size:0.78rem;font-weight:700;">${a.id}</span>
              <span class="status-pill ${ui.statusClass(a.status)}">${a.status}</span>
            </div>
            <h3>${a.equipmentName}</h3>
            <div class="dash-agreement-meta">
              <div><span>DEPLOYED SITE</span><strong>${a.site}</strong></div>
              <div><span>LEASE EXPIRY</span><strong>${a.endDate}</strong></div>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;gap:0.4rem;font-size:0.7rem;" class="mono">
                <span style="white-space:nowrap;">TELEMETRY</span><span class="text-amber" style="white-space:nowrap;">${a.hoursLogged} / ${a.hoursLimit} HRS (${pct}%)</span>
              </div>
              <div class="strength-meter" style="margin-top:0.38rem;"><div class="strength-meter__bar" style="width:${pct}%;background:var(--amber);"></div></div>
            </div>
            <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
              <button type="button" class="btn btn--metal btn--sm" style="flex:1 1 auto;" data-extend-agr="${a.id}">Request +14d Extend</button>
              <a href="${pageUrl('maintenance.html')}" class="btn btn--ghost btn--sm" style="flex:1 1 auto;">Log Service</a>
            </div>
          </div>
        </div>
      `;
    }).join('');

    document.getElementById('userAgreementsGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-extend-agr]');
      if (btn) ui.toast(`Extension request logged for agreement ${btn.dataset.extendAgr}.`);
    });

    const historyBody = document.getElementById('userHistoryBody');
    const historyFilter = document.getElementById('historyFilterInput');
    const historySeed = [
      { ref: 'BK-7712', unit: 'Komatsu PC200-8 Excavator', period: 'Aug 04 – Sep 12, 2026', site: 'Port Arthur Dock', total: 22400 },
      { ref: 'BK-7504', unit: 'Caterpillar DP160 Forklift', period: 'Jun 10 – Jul 15, 2026', site: 'Houston Rail Terminal', total: 9800 },
      { ref: 'BK-7290', unit: 'Cummins QSK-800 Power Rig', period: 'Apr 01 – May 20, 2026', site: 'Freeport Grid Substation', total: 19400 }
    ];
    const renderHist = () => {
      const q = (historyFilter?.value || '').toLowerCase();
      const rows = historySeed.filter(r => r.unit.toLowerCase().includes(q) || r.site.toLowerCase().includes(q) || r.ref.toLowerCase().includes(q));
      historyBody.innerHTML = rows.map(r => `
        <tr>
          <td class="mono">${r.ref}</td>
          <td><strong>${r.unit}</strong></td>
          <td class="mono">${r.period}</td>
          <td>${r.site}</td>
          <td class="mono">${store.formatMoney(r.total)}</td>
          <td><a href="${pageUrl('quote.html')}" class="btn btn--ghost btn--sm">Re-Book</a></td>
        </tr>
      `).join('');
    };
    historyFilter?.addEventListener('input', renderHist);
    renderHist();

    document.getElementById('userInvoicesBody').innerHTML = invoices.map(inv => `
      <tr>
        <td class="mono">${inv.id}</td>
        <td class="mono">${inv.date}</td>
        <td>${inv.description}</td>
        <td class="mono">${store.formatMoney(inv.amount)}</td>
        <td><span class="status-pill ${ui.statusClass(inv.status)}">${inv.status}</span></td>
        <td><button type="button" class="btn btn--metal btn--sm" data-view-inv="${inv.id}">Inspect</button></td>
      </tr>
    `).join('');

    document.getElementById('userInvoicesBody').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-view-inv]');
      if (!btn) return;
      const inv = invoices.find(x => x.id === btn.dataset.viewInv);
      if (inv) ui.toast(`Demo Invoice ${inv.id}: ${store.formatMoney(inv.amount)} (${inv.status}). No live payment processing.`);
    });

    document.getElementById('userProfileForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      syncIdentityCard(
        document.getElementById('profileName')?.value,
        document.getElementById('profileCompany')?.value,
        document.getElementById('profileEmail')?.value
      );
      ui.toast('Operator profile preferences saved locally.');
    });

    document.getElementById('userLogoutBtn')?.addEventListener('click', () => {
      store.logout();
      ui.toast('Signed out cleanly.');
      window.location.href = pageUrl('login.html');
    });
  }

  /* 9. ADMIN DASHBOARD (FULL INVENTORY CRUD + ANALYTICS + STATUS MANAGEMENT) */
  function initAdminDashboard() {
    const store = getStore();
    const ui = getUI();
    const root = document.getElementById('adminDashboardRoot');
    if (!root) return;

    const curSession = store.getSession();
    const adminName = curSession?.role === 'admin' ? curSession.name : 'John Doe';
    const adminCompany = curSession?.role === 'admin' ? curSession.company : 'EquipLease Global Operations';
    const adminTier = curSession?.role === 'admin' ? curSession.tier : 'Fleet Commander';
    const adminMetaEl = document.getElementById('dashAdminMeta');
    if (adminMetaEl) adminMetaEl.textContent = `${adminName.toUpperCase()} // ${adminCompany} // ${adminTier}`;
    const admParts = String(adminName || 'John Doe').trim().split(/\s+/).filter(Boolean);
    const admInitials = ((admParts[0]?.[0] || 'J') + (admParts[1]?.[0] || '')).toUpperCase();
    const sideAdmAvEl = document.querySelector('#adminDashboardRoot .dash-sidebar__avatar');
    if (sideAdmAvEl) sideAdmAvEl.textContent = admInitials;
    const sideAdmNameEl = document.getElementById('sideAdmName');
    if (sideAdmNameEl) sideAdmNameEl.textContent = adminName;
    const sideAdmSubEl = document.getElementById('sideAdmSub');
    if (sideAdmSubEl) sideAdmSubEl.textContent = `${adminTier} // Ops`;

    const modal = document.getElementById('adminCrudModal');
    const crudForm = document.getElementById('adminCrudForm');
    let activeInvCat = 'All';
    let activeEnqStatus = 'All';

    const statusDotClass = (status) => {
      const s = String(status || '').toLowerCase();
      if (s === 'available') return 'dash-matrix-dot--available';
      if (s === 'on site') return 'dash-matrix-dot--rented';
      if (s === 'reserved') return 'dash-matrix-dot--reserved';
      return 'dash-matrix-dot--maint';
    };

    const renderAll = () => {
      const equip = store.getEquipment();
      const enquiries = store.getEnquiries();
      const agreements = store.getAgreements();
      const customers = store.getCustomers();
      const invoices = store.getInvoices();
      const isPaidInvoice = (inv) => String(inv.status || '').toLowerCase().includes('paid');
      const invoicedTotal = invoices.reduce((s, i) => s + i.amount, 0);
      const collectedTotal = invoices.filter(isPaidInvoice).reduce((s, i) => s + i.amount, 0);
      const collectionPct = invoicedTotal ? Math.round((collectedTotal / invoicedTotal) * 100) : 0;

      const availCount = equip.filter(x => x.status === 'Available').length;
      const maintCount = equip.filter(x => x.status === 'Maintenance').length;
      const pendingEnqCount = enquiries.filter(x => x.status === 'Pending Review').length;
      const readinessPct = equip.length ? Math.round(((equip.length - maintCount) / equip.length) * 100) : 0;

      document.getElementById('admKpiFleet').textContent = equip.length;
      document.getElementById('admKpiAvail').textContent = availCount;
      document.getElementById('admKpiEnq').textContent = pendingEnqCount;
      document.getElementById('admKpiRev').textContent = store.formatMoney(agreements.reduce((s, a) => s + a.monthlyRate, 0));
      document.getElementById('admKpiInvoiced').textContent = store.formatMoney(invoicedTotal);
      document.getElementById('admKpiCollected').textContent = store.formatMoney(collectedTotal);
      document.getElementById('admKpiOutstanding').textContent = store.formatMoney(invoicedTotal - collectedTotal);
      const rateBadge = document.getElementById('admCollectionRate');
      if (rateBadge) rateBadge.textContent = `${collectionPct}% PAID`;

      const setSideEl = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
      setSideEl('sideAdmInvBadge', String(equip.length));
      setSideEl('sideAdmPendingBadge', String(pendingEnqCount));
      setSideEl('sideAdmReadyPct', `${readinessPct}%`);
      const sideReadyBar = document.getElementById('sideAdmReadyBar');
      if (sideReadyBar) sideReadyBar.style.width = `${readinessPct}%`;

      drawBarChart(document.getElementById('adminRevenueChart'), ['JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], [184, 212, 198, 245, 268, 294], '$', '#FF8A00');
      const catCounts = ['Excavators', 'Cranes', 'Forklifts', 'Manufacturing', 'Lifting Systems'].map(c => equip.filter(x => x.category === c).length);
      drawBarChart(document.getElementById('adminCategoryChart'), ['EXCAV', 'CRANES', 'FORK', 'MFG', 'LIFT'], catCounts, '', '#C86D3B');

      // CRUD Table with division pill + search
      const q = (document.getElementById('adminInvSearch')?.value || '').toLowerCase();
      const filteredEquip = equip.filter(x =>
        (activeInvCat === 'All' || x.category === activeInvCat) &&
        (x.name.toLowerCase().includes(q) || x.sku.toLowerCase().includes(q) || x.category.toLowerCase().includes(q) || x.depot.toLowerCase().includes(q))
      );
      const invCountEl = document.getElementById('adminInvCountLabel');
      if (invCountEl) invCountEl.textContent = `${filteredEquip.length} Units Shown`;
      document.getElementById('adminInventoryBody').innerHTML = filteredEquip.length
        ? filteredEquip.map(item => `
          <tr>
            <td class="mono">${item.sku}</td>
            <td><strong>${item.name}</strong><br><span class="mono text-muted" style="font-size:0.73rem;">${item.category} // ${item.depot}</span></td>
            <td class="mono">${store.formatMoney(item.dailyRate)}/d</td>
            <td><span class="status-pill ${ui.statusClass(item.status)}">${item.status}</span></td>
            <td>
              <div style="display:flex;gap:0.45rem;">
                <button type="button" class="btn btn--metal btn--sm" data-edit-eq="${item.id}">Edit</button>
                <button type="button" class="btn btn--ghost btn--sm" data-del-eq="${item.id}" style="color:var(--status-maint);">Delete</button>
              </div>
            </td>
          </tr>
        `).join('')
        : `<tr><td colspan="5" class="mono text-muted" style="text-align:center;padding:1.4rem;">No fleet units match current division or search filter.</td></tr>`;

      // Availability Matrix + Live Status Strip
      const setStatText = (id, count) => { const el = document.getElementById(id); if (el) el.textContent = count; };
      setStatText('admMatAvail', equip.filter(x => x.status === 'Available').length);
      setStatText('admMatSite', equip.filter(x => x.status === 'On Site').length);
      setStatText('admMatRes', equip.filter(x => x.status === 'Reserved').length);
      setStatText('admMatMaint', equip.filter(x => x.status === 'Maintenance').length);

      document.getElementById('adminStatusMatrix').innerHTML = equip.map(item => `
        <div class="panel dash-matrix-card">
          <div class="panel__body">
            <div class="dash-matrix-head">
              <span class="mono text-amber" style="font-size:0.7rem;">${item.sku}</span>
              <span class="dash-matrix-dot ${statusDotClass(item.status)}" aria-hidden="true"></span>
            </div>
            <strong style="font-size:0.92rem;line-height:1.22;">${item.name}</strong>
            <select class="field__select" data-status-eq="${item.id}" aria-label="Change status for ${item.name}">
              ${['Available', 'On Site', 'Reserved', 'Maintenance'].map(st => `<option value="${st}" ${item.status === st ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </div>
        </div>
      `).join('');

      // Enquiries Queue with status filter pills
      const filteredEnq = activeEnqStatus === 'All'
        ? enquiries
        : enquiries.filter(e => e.status === activeEnqStatus);
      const enqCountEl = document.getElementById('adminEnqCountLabel');
      if (enqCountEl) enqCountEl.textContent = `${filteredEnq.length} ${filteredEnq.length === 1 ? 'Enquiry' : 'Enquiries'}`;
      document.getElementById('adminEnquiriesBody').innerHTML = filteredEnq.length
        ? filteredEnq.map(e => `
          <tr>
            <td class="mono">${e.id}</td>
            <td><strong>${e.customerName}</strong><br><span class="text-muted" style="font-size:0.78rem;">${e.company}</span></td>
            <td>${e.equipmentName} (${e.durationDays}d)</td>
            <td class="mono">${store.formatMoney(e.estimatedTotal)}</td>
            <td><span class="status-pill ${ui.statusClass(e.status)}">${e.status}</span></td>
            <td>
              <div style="display:flex;gap:0.4rem;">
                <button type="button" class="btn btn--primary btn--sm" data-enq-act="Approved" data-enq-id="${e.id}">Approve</button>
                <button type="button" class="btn btn--ghost btn--sm" data-enq-act="Declined" data-enq-id="${e.id}">Decline</button>
              </div>
            </td>
          </tr>
        `).join('')
        : `<tr><td colspan="6" class="mono text-muted" style="text-align:center;padding:1.4rem;">No enquiries in "${activeEnqStatus}" status.</td></tr>`;

      // Leasing Agreements
      document.getElementById('adminAgreementsBody').innerHTML = agreements.map(a => `
        <tr>
          <td class="mono">${a.id}</td>
          <td>${a.company}</td>
          <td>${a.equipmentName}</td>
          <td class="mono">${a.endDate}</td>
          <td class="mono">${store.formatMoney(a.monthlyRate)}/mo</td>
          <td><span class="status-pill ${ui.statusClass(a.status)}">${a.status}</span></td>
        </tr>
      `).join('');

      // Customers
      document.getElementById('adminCustomersBody').innerHTML = customers.map(c => `
        <tr>
          <td class="mono">${c.id}</td>
          <td><strong>${c.name}</strong><br><span class="text-muted" style="font-size:0.78rem;">${c.email}</span></td>
          <td>${c.company}</td>
          <td><span class="spec-badge">${c.tier}</span></td>
          <td class="mono">${c.activeUnits}</td>
          <td class="mono">${store.formatMoney(c.totalSpend)}</td>
        </tr>
      `).join('');

      // Payments & Invoices
      document.getElementById('adminInvoiceBody').innerHTML = invoices.map(inv => {
        const paid = isPaidInvoice(inv);
        return `
        <tr>
          <td class="mono">${inv.id}</td>
          <td class="mono">${inv.date}</td>
          <td class="mono">${inv.agreement}</td>
          <td>${inv.description}</td>
          <td class="mono">${store.formatMoney(inv.amount)}</td>
          <td><span class="status-pill ${ui.statusClass(inv.status)}">${inv.status}</span></td>
          <td><button type="button" class="btn ${paid ? 'btn--ghost' : 'btn--primary'} btn--sm" data-inv-toggle="${inv.id}">${paid ? 'Mark Due' : 'Mark Paid'}</button></td>
        </tr>`;
      }).join('');
    };

    const openModal = (item = null) => {
      document.getElementById('crudEditId').value = item ? item.id : '';
      document.getElementById('crudName').value = item ? item.name : '';
      document.getElementById('crudSku').value = item ? item.sku : 'EQL-NEW-' + Math.floor(100 + Math.random() * 899);
      document.getElementById('crudCategory').value = item ? item.category : 'Excavators';
      document.getElementById('crudBrand').value = item ? item.brand : 'Caterpillar';
      document.getElementById('crudDailyRate').value = item ? item.dailyRate : 950;
      document.getElementById('crudDepot').value = item ? item.depot : 'Houston Mega-Depot';
      document.getElementById('crudModalTitle').textContent = item ? `Edit Fleet Unit // ${item.sku}` : 'Register New Fleet Equipment';
      modal.classList.add('is-open');
    };

    document.getElementById('adminAddEqBtn')?.addEventListener('click', () => openModal(null));
    document.getElementById('sidebarAddEqBtn')?.addEventListener('click', () => openModal(null));
    document.getElementById('adminCloseModalBtn')?.addEventListener('click', () => modal.classList.remove('is-open'));
    document.getElementById('adminResetSeedBtn')?.addEventListener('click', () => {
      store.resetEquipmentSeed();
      renderAll();
      ui.toast('Inventory restored to verified factory seed.');
    });

    document.getElementById('adminInvSearch')?.addEventListener('input', renderAll);

    document.getElementById('adminInvCatBar')?.addEventListener('click', (e) => {
      const pill = e.target.closest('[data-admin-cat]');
      if (!pill) return;
      activeInvCat = pill.dataset.adminCat;
      document.querySelectorAll('[data-admin-cat]').forEach(b => b.classList.toggle('is-active', b === pill));
      renderAll();
    });

    document.getElementById('adminEnqFilterBar')?.addEventListener('click', (e) => {
      const pill = e.target.closest('[data-admin-enq-filter]');
      if (!pill) return;
      activeEnqStatus = pill.dataset.adminEnqFilter;
      document.querySelectorAll('[data-admin-enq-filter]').forEach(b => b.classList.toggle('is-active', b === pill));
      renderAll();
    });

    document.getElementById('adminInvoiceBody')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-inv-toggle]');
      if (!btn) return;
      const list = store.getInvoices().map(inv => inv.id === btn.dataset.invToggle
        ? { ...inv, status: String(inv.status || '').toLowerCase().includes('paid') ? 'Due Net-15' : 'Paid' }
        : inv);
      store.saveInvoices(list);
      renderAll();
      ui.toast(`Invoice ${btn.dataset.invToggle} payment status updated.`);
    });

    document.getElementById('adminInventoryBody')?.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-eq]');
      const delBtn = e.target.closest('[data-del-eq]');
      if (editBtn) {
        openModal(store.getEquipmentById(editBtn.dataset.editEq));
      } else if (delBtn) {
        const next = store.getEquipment().filter(x => x.id !== delBtn.dataset.delEq);
        store.saveEquipment(next);
        renderAll();
        ui.toast('Equipment unit removed from catalog.');
      }
    });

    crudForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const editId = document.getElementById('crudEditId').value;
      const list = store.getEquipment();
      const daily = Math.max(100, Number(document.getElementById('crudDailyRate').value) || 900);
      const name = document.getElementById('crudName').value.trim();
      if (!name) return;

      if (editId) {
        const updated = list.map(x => x.id === editId ? {
          ...x,
          name,
          sku: document.getElementById('crudSku').value.trim(),
          category: document.getElementById('crudCategory').value,
          brand: document.getElementById('crudBrand').value.trim(),
          depot: document.getElementById('crudDepot').value.trim(),
          dailyRate: daily,
          weeklyRate: daily * 5.5,
          monthlyRate: daily * 18
        } : x);
        store.saveEquipment(updated);
        ui.toast(`Updated ${name}.`);
      } else {
        const fallbackImg = list[0]?.image || getStore().IMAGES.homeCatEarth;
        list.unshift({
          id: 'eq-' + Date.now(),
          sku: document.getElementById('crudSku').value.trim(),
          name,
          brand: document.getElementById('crudBrand').value.trim() || 'EquipLease',
          category: document.getElementById('crudCategory').value,
          powerType: 'Diesel Stage V',
          dailyRate: daily,
          weeklyRate: Math.round(daily * 5.5),
          monthlyRate: Math.round(daily * 18),
          status: 'Available',
          featured: true,
          depot: document.getElementById('crudDepot').value.trim() || 'Houston Mega-Depot',
          summary: 'Newly provisioned heavy industrial fleet unit ready for multi-shift commercial deployment.',
          image: fallbackImg,
          gallery: [fallbackImg],
          specs: { weight: '22,000 kg', power: '185 kW', capacity: 'Heavy Duty', reach: '10.2 m', hydraulics: '340 bar', emission: 'EU Stage V' },
          curve: [75, 86, 94, 96, 91, 84],
          bookedDays: [14, 15]
        });
        store.saveEquipment(list);
        ui.toast(`Created fleet asset ${name}.`);
      }
      modal.classList.remove('is-open');
      renderAll();
    });

    document.getElementById('adminStatusMatrix')?.addEventListener('change', (e) => {
      const sel = e.target.closest('[data-status-eq]');
      if (!sel) return;
      const updated = store.getEquipment().map(x => x.id === sel.dataset.statusEq ? { ...x, status: sel.value } : x);
      store.saveEquipment(updated);
      renderAll();
      ui.toast(`Status updated to ${sel.value}.`);
    });

    document.getElementById('adminEnquiriesBody')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-enq-act]');
      if (!btn) return;
      store.updateEnquiryStatus(btn.dataset.enqId, btn.dataset.enqAct);
      renderAll();
      ui.toast(`Enquiry ${btn.dataset.enqId} marked ${btn.dataset.enqAct}.`);
    });

    const sysToggle = document.getElementById('adminMaintModeToggle');
    if (sysToggle) {
      const sys = store.getSystemSettings();
      const statusTextEl = document.getElementById('adminMaintStatusText');
      const syncMaintText = (on) => {
        if (statusTextEl) statusTextEl.textContent = on ? 'Header alert flag active' : 'Standard nominal operation';
      };
      sysToggle.checked = Boolean(sys.maintenanceBanner);
      syncMaintText(sysToggle.checked);
      sysToggle.addEventListener('change', () => {
        store.saveSystemSettings({ ...sys, maintenanceBanner: sysToggle.checked });
        syncMaintText(sysToggle.checked);
        ui.renderHeader();
        ui.toast(`Maintenance console indicator ${sysToggle.checked ? 'enabled' : 'disabled'}.`);
      });
    }

    document.getElementById('adminLogoutBtn')?.addEventListener('click', () => {
      store.logout();
      window.location.href = pageUrl('login.html');
    });

    renderAll();
    window.addEventListener('resize', renderAll);
    new MutationObserver(renderAll).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  /* 10. 404 & SYSTEM MAINTENANCE */
  function initUtilityPages() {
    document.getElementById('errorSearchForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = document.getElementById('errorSearchInput')?.value.trim() || '';
      window.location.href = `${pageUrl('catalog.html')}${q ? '?q=' + encodeURIComponent(q) : ''}`;
    });

    const cdWrap = document.getElementById('maintCountdown');
    if (cdWrap) {
      const totalInitial = 4 * 3600 + 28 * 60 + 42;
      let remaining = totalInitial;
      const bar = document.getElementById('maintCountdownBar');
      const update = () => {
        const days = Math.floor(remaining / 86400);
        const hrs = Math.floor((remaining % 86400) / 3600);
        const mins = Math.floor((remaining % 3600) / 60);
        const secs = remaining % 60;
        const pad = n => String(n).padStart(2, '0');
        document.getElementById('cdDays').textContent = pad(days);
        document.getElementById('cdHours').textContent = pad(hrs);
        document.getElementById('cdMins').textContent = pad(mins);
        document.getElementById('cdSecs').textContent = pad(secs);
        if (bar) {
          const pct = Math.max(15, Math.min(100, Math.round(((totalInitial - remaining) / totalInitial) * 28 + 72)));
          bar.style.width = `${pct}%`;
        }
        if (remaining > 0) remaining--;
      };
      update();
      setInterval(update, 1000);
    }

    document.getElementById('sysMaintSupportForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      getUI().toast('Emergency dispatch ping logged (Demo). Call +1 (800) 555-0194 for 24/7 dispatch.');
      e.target.reset();
    });
  }

  /* Bootstrap Router */
  document.addEventListener('DOMContentLoaded', () => {
    getUI().init();
    getMotion().init();

    const page = document.body.dataset.page;
    if (page === 'home') initHome();
    else if (page === 'catalog') initCatalog();
    else if (page === 'details') initDetails();
    else if (page === 'plans') initPlans();
    else if (page === 'quote') initQuote();
    else if (page === 'maintenance' || page === 'contact') initSupportAndContact();
    else if (page === 'login' || page === 'signup') initAuth();
    else if (page === 'user-dashboard') initUserDashboard();
    else if (page === 'admin-dashboard') initAdminDashboard();
    else if (page === '404' || page === 'system-maintenance') initUtilityPages();
  });
})();
