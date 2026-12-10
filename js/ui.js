/* ==========================================================================
   EquipLease — Shared UI Chrome, Theme Toggle, Modals, Cards & Accordions
   ========================================================================== */

(() => {
  'use strict';

  const getStore = () => window.EquipLease.Store;

  // Resolve page links relative to the current directory so the shared scripts
  // work from both the site root (index.html) and the /pages/ directory.
  const IN_PAGES_DIR = /(?:^|\/)pages\/[^/]*$/.test(window.location.pathname.replace(/\\/g, '/'));
  const PAGES_PREFIX = IN_PAGES_DIR ? '' : 'pages/';
  const HOME_PREFIX = IN_PAGES_DIR ? '../' : '';

  const pageUrl = (target) => {
    if (!target) return target;
    const [file, ...query] = String(target).split('?');
    const suffix = query.length ? `?${query.join('?')}` : '';
    if (file === 'index.html') return `${HOME_PREFIX}index.html${suffix}`;
    return `${PAGES_PREFIX}${file}${suffix}`;
  };

  const NAV_ITEMS = [
    { href: 'index.html', label: 'Home' },
    { href: 'catalog.html', label: 'Catalog' },
    { href: 'plans.html', label: 'Plans' },
    { href: 'quote.html', label: 'Quote' },
    { href: 'about.html', label: 'About' },
    { href: 'contact.html', label: 'Contact' }
  ];

  // Standalone portal, auth, error, and maintenance pages omit the full navbar & footer.
  const MINIMAL_CHROME_PAGES = new Set([
    'user-dashboard',
    'admin-dashboard',
    'login',
    'signup',
    '404',
    'maintenance'
  ]);

  const UI = {
    isMinimalChrome() {
      const page = document.body?.dataset?.page || '';
      const header = document.getElementById('siteHeader');
      return MINIMAL_CHROME_PAGES.has(page) || header?.dataset?.chrome === 'minimal';
    },

    renderLogoMark(gradId = 'elBrandHdr') {
      return `
        <span class="brand__mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${gradId}" x1="3" y1="3" x2="29" y2="29" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#FFB224"/>
                <stop offset="55%" stop-color="#FF8A00"/>
                <stop offset="100%" stop-color="#CD6E3D"/>
              </linearGradient>
            </defs>
            <!-- Chamfered obsidian badge -->
            <path d="M2.5 8.5L8.5 2.5H29.5V23.5L23.5 29.5H2.5V8.5Z" fill="#0D1016" stroke="url(#${gradId})" stroke-width="2"/>
            <!-- Ground reference -->
            <path d="M6.4 25.4H25.8" stroke="#7C8799" stroke-width="1.3" stroke-linecap="round"/>
            <!-- Crawler tracks -->
            <rect x="7" y="20.8" width="12.4" height="4" rx="2" fill="url(#${gradId})"/>
            <circle cx="9.7" cy="22.8" r="0.95" fill="#0D1016"/>
            <circle cx="13.2" cy="22.8" r="0.95" fill="#0D1016"/>
            <circle cx="16.7" cy="22.8" r="0.95" fill="#0D1016"/>
            <!-- Machine house and cab -->
            <path d="M8.3 20.6V17.7L11.2 15.2H15.5L16.9 17.1V20.6H8.3Z" fill="url(#${gradId})"/>
            <path d="M10.1 17.4L11.7 16.1H14.1L15 17.4H10.1Z" fill="#0D1016" opacity="0.85"/>
            <!-- Boom, stick and bucket -->
            <path d="M15.9 16.4L20.7 9.6" stroke="url(#${gradId})" stroke-width="2.8" stroke-linecap="square"/>
            <path d="M20.7 9.6L25.5 13.9" stroke="url(#${gradId})" stroke-width="2.4" stroke-linecap="square"/>
            <path d="M25.1 13.2L28.2 14.8L27.1 17.5L24.4 15.9L25.1 13.2Z" fill="url(#${gradId})"/>
            <!-- Pivot pins and hydraulic ram -->
            <path d="M18.6 15.2L21.6 11.6" stroke="#E2E8F0" stroke-width="1.1" stroke-linecap="round" opacity="0.85"/>
            <circle cx="20.7" cy="9.6" r="1.05" fill="#E2E8F0"/>
            <circle cx="25.4" cy="13.9" r="0.95" fill="#E2E8F0"/>
          </svg>
        </span>
      `;
    },

    renderBrandMarkup(gradId = 'elBrandHdr', tagline = 'HEAVY FLEET SYSTEMS', extraStyle = '') {
      return `
        <a href="${pageUrl('index.html')}" class="brand" aria-label="EquipLease Home"${extraStyle ? ` style="${extraStyle}"` : ''}>
          ${this.renderLogoMark(gradId)}
          <span class="brand__meta">
            <span>EQUIPLEASE</span>
            <span class="brand__sub">${tagline}</span>
          </span>
        </a>
      `;
    },

    renderProfileMenu() {
      const activeFile = this.currentPageFile();
      return `
        <div class="profile-menu" id="profileMenu">
          <button type="button" id="profileMenuBtn" class="icon-btn profile-menu__btn" aria-haspopup="menu" aria-expanded="false" aria-controls="profileDropdown" aria-label="Open portal profile menu" title="User &amp; Admin Portals">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="8" r="4"/>
              <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6"/>
            </svg>
          </button>
          <div id="profileDropdown" class="profile-dropdown" role="menu" aria-labelledby="profileMenuBtn">
            <div class="profile-dropdown__head">Select Dashboard</div>
            <a href="${pageUrl('user-dashboard.html')}" class="profile-dropdown__item ${activeFile === 'user-dashboard.html' ? 'is-active' : ''}" role="menuitem">
              <span>User Dashboard</span>
              <span class="profile-dropdown__sub">CLIENT</span>
            </a>
            <a href="${pageUrl('admin-dashboard.html')}" class="profile-dropdown__item ${activeFile === 'admin-dashboard.html' ? 'is-active' : ''}" role="menuitem">
              <span>Admin Dashboard</span>
              <span class="profile-dropdown__sub">OPS</span>
            </a>
          </div>
        </div>
      `;
    },

    bindHeaderUtilities() {
      this.applyTheme(getStore().getTheme());
      document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
        const next = getStore().getTheme() === 'dark' ? 'light' : 'dark';
        this.applyTheme(next);
        this.toast(`Switched to ${next === 'dark' ? 'Obsidian Graphite' : 'Concrete Titanium'} theme.`);
      });

      const menu = document.getElementById('profileMenu');
      const btn = document.getElementById('profileMenuBtn');
      const dropdown = document.getElementById('profileDropdown');
      if (!menu || !btn || !dropdown) return;

      const setMenuOpen = (open) => {
        dropdown.classList.toggle('is-open', open);
        btn.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
      };

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        setMenuOpen(!dropdown.classList.contains('is-open'));
      });

      dropdown.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setMenuOpen(false));
      });

      if (!this._profileGlobalsBound) {
        this._profileGlobalsBound = true;
        document.addEventListener('click', (e) => {
          const liveMenu = document.getElementById('profileMenu');
          const liveBtn = document.getElementById('profileMenuBtn');
          const liveDrop = document.getElementById('profileDropdown');
          if (!liveMenu || !liveBtn || !liveDrop) return;
          if (!liveMenu.contains(e.target)) {
            liveDrop.classList.remove('is-open');
            liveBtn.classList.remove('is-open');
            liveBtn.setAttribute('aria-expanded', 'false');
          }
        });
        document.addEventListener('keydown', (e) => {
          if (e.key !== 'Escape') return;
          const liveBtn = document.getElementById('profileMenuBtn');
          const liveDrop = document.getElementById('profileDropdown');
          if (liveDrop?.classList.contains('is-open')) {
            liveDrop.classList.remove('is-open');
            liveBtn?.classList.remove('is-open');
            liveBtn?.setAttribute('aria-expanded', 'false');
            liveBtn?.focus();
          }
        });
      }
    },
    init() {
      this.applyTheme(getStore().getTheme());
      this.renderHeader();
      this.renderFooter();
      this.ensureToastStack();
      this.initPageTransitions();
      this.initBackToTop();
      this.initAccordions();
      this.initTabs();
      this.initStickyHeaderState();
      this.initDashboardSidebar();
    },

    initPageTransitions() {
      let veil = document.getElementById('pageTransitionVeil');
      if (!veil) {
        veil = document.createElement('div');
        veil.id = 'pageTransitionVeil';
        veil.className = 'page-transition-veil';
        document.body.appendChild(veil);
      }
      window.addEventListener('pageshow', () => veil.classList.remove('is-active'));

      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;

      document.addEventListener('click', (e) => {
        const a = e.target.closest('a[href]');
        if (!a) return;
        const href = a.getAttribute('href');
        if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('tel:') || href.startsWith('mailto:') || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        veil.classList.add('is-active');
        setTimeout(() => { window.location.href = href; }, 220);
      });
    },

    currentPageFile() {
      const path = window.location.pathname.split('/').pop();
      return path && path.length ? path : 'index.html';
    },

    applyTheme(theme) {
      getStore().setTheme(theme);
      const btn = document.getElementById('themeToggleBtn');
      if (btn) {
        const isDark = theme === 'dark';
        btn.setAttribute('aria-label', isDark ? 'Switch to light architectural concrete mode' : 'Switch to dark obsidian graphite mode');
        btn.setAttribute('title', isDark ? 'Light Concrete Mode' : 'Dark Obsidian Mode');
        btn.innerHTML = isDark
          ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`
          : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>`;
      }
    },

    renderHeader() {
      const mount = document.getElementById('siteHeader');
      if (!mount) return;

      const minimal = this.isMinimalChrome();
      mount.classList.toggle('site-header--minimal', minimal);

      if (minimal) {
        mount.innerHTML = `
          <div class="container nav-inner">
            ${this.renderBrandMarkup()}
            <div class="nav-actions">
              ${this.renderProfileMenu()}
              <button type="button" id="themeToggleBtn" class="icon-btn" aria-label="Toggle color theme"></button>
            </div>
          </div>
        `;
        document.getElementById('mobileNavDrawer')?.remove();
        this.bindHeaderUtilities();
        return;
      }

      const activeFile = this.currentPageFile();
      const session = getStore().getSession();
      const sys = getStore().getSystemSettings();

      const portalHref = session
        ? pageUrl(session.role === 'admin' ? 'admin-dashboard.html' : 'user-dashboard.html')
        : pageUrl('login.html');
      const portalLabel = session
        ? (session.role === 'admin' ? 'Admin Ops' : 'My Portal')
        : 'Portal Login';

      mount.innerHTML = `
        <div class="container nav-inner">
          ${this.renderBrandMarkup()}

          <nav class="nav-links" aria-label="Primary Navigation">
            ${NAV_ITEMS.map(item => `
              <a href="${pageUrl(item.href)}" class="nav-link ${activeFile === item.href ? 'is-active' : ''}">${item.label}</a>
            `).join('')}
          </nav>

          <div class="nav-actions">
            ${sys.maintenanceBanner ? `<a href="${pageUrl('system-maintenance.html')}" class="spec-badge" title="Scheduled Maintenance Console">SYS // MAINT</a>` : ''}
            ${this.renderProfileMenu()}
            <button type="button" id="themeToggleBtn" class="icon-btn" aria-label="Toggle color theme"></button>
            <a href="${portalHref}" class="nav-portal-btn nav-portal-desktop">
              <span style="width:7px;height:7px;border-radius:50%;background:var(--amber);"></span>
              <span>${portalLabel}</span>
            </a>
            <button type="button" id="mobileMenuOpenBtn" class="icon-btn nav-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="mobileNavDrawer">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
          </div>
        </div>
      `;

      // Render Mobile Drawer outside header
      let drawer = document.getElementById('mobileNavDrawer');
      if (!drawer) {
        drawer = document.createElement('div');
        drawer.id = 'mobileNavDrawer';
        drawer.className = 'mobile-drawer';
        drawer.setAttribute('aria-hidden', 'true');
        document.body.appendChild(drawer);
      }

      drawer.innerHTML = `
        <div class="mobile-drawer__head">
          <span class="brand">
            ${this.renderLogoMark('elBrandDrawer')}
            <span>EQUIPLEASE</span>
          </span>
          <button type="button" id="mobileMenuCloseBtn" class="icon-btn" aria-label="Close navigation menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <nav class="mobile-drawer__nav" aria-label="Mobile Navigation">
          ${NAV_ITEMS.map(item => `
            <a href="${pageUrl(item.href)}" class="mobile-drawer__link ${activeFile === item.href ? 'is-active' : ''}">
              <span>${item.label}</span>
              <span class="mono text-amber">→</span>
            </a>
          `).join('')}
          <a href="${portalHref}" class="mobile-drawer__link">
            <span>${portalLabel}</span>
            <span class="mono text-amber">→</span>
          </a>
          <a href="${pageUrl('signup.html')}" class="mobile-drawer__link">
            <span>Create Account</span>
            <span class="mono text-amber">→</span>
          </a>
        </nav>
        <div class="mono text-muted" style="font-size:0.75rem;">
          24/7 DISPATCH TELEMETRY // +1 (800) 555-0194
        </div>
      `;

      this.bindHeaderUtilities();

      const openBtn = document.getElementById('mobileMenuOpenBtn');
      const closeBtn = document.getElementById('mobileMenuCloseBtn');
      const setOpen = (open) => {
        drawer.classList.toggle('is-open', open);
        drawer.setAttribute('aria-hidden', String(!open));
        openBtn?.setAttribute('aria-expanded', String(open));
      };
      openBtn?.addEventListener('click', () => setOpen(true));
      closeBtn?.addEventListener('click', () => setOpen(false));
      drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    },

    renderFooter() {
      const mount = document.getElementById('siteFooter');
      if (this.isMinimalChrome()) {
        mount?.remove();
        return;
      }
      if (!mount) return;
      mount.innerHTML = `
        <div class="footer-inner">
          <div class="container">
            <div class="footer-main">
              <div class="footer-brand">
                ${this.renderBrandMarkup('elBrandFoot', 'INDUSTRIAL FLEET INFRASTRUCTURE')}
                <p class="footer-brand__statement">HEAVY IRON.<br><span>ZERO DOWNTIME.</span></p>
                <p class="footer-brand__desc">
                  Precision-engineered heavy machinery leasing, telematics fleet management, and 24/7 field support across global construction and manufacturing corridors.
                </p>

                <div class="footer-contact">
                  <a href="tel:+18005550194" class="footer-contact__item">
                    <span class="footer-contact__label">24/7 Dispatch</span>
                    <span class="footer-contact__value">+1 (800) 555-0194</span>
                  </a>
                  <a href="mailto:dispatch@equiplease.io" class="footer-contact__item">
                    <span class="footer-contact__label">Deployment Desk</span>
                    <span class="footer-contact__value">dispatch@equiplease.io</span>
                  </a>
                </div>

                <div class="footer-brand__status">
                  <span class="status-pill status-pill--available">Fleet Telemetry Online</span>
                  <a href="${pageUrl('system-maintenance.html')}" class="footer-status-link">Status Console →</a>
                </div>
              </div>

              <nav class="footer-nav" aria-label="Footer navigation">
                <div class="footer-col">
                  <div class="footer-col__title"><span>01</span> Fleet &amp; Leasing</div>
                  <ul class="footer-links">
                    <li><a href="${pageUrl('catalog.html')}">Equipment Catalog</a></li>
                    <li><a href="${pageUrl('equipment-details.html')}?id=eq-cat330">Flagship Spec Sheet</a></li>
                    <li><a href="${pageUrl('plans.html')}">Rental &amp; Leasing Plans</a></li>
                    <li><a href="${pageUrl('quote.html')}">Request a Quote</a></li>
                  </ul>
                </div>

                <div class="footer-col">
                  <div class="footer-col__title"><span>02</span> Operations</div>
                  <ul class="footer-links">
                    <li><a href="${pageUrl('about.html')}">About EquipLease</a></li>
                    <li><a href="${pageUrl('maintenance.html')}">Maintenance &amp; Support</a></li>
                    <li><a href="${pageUrl('contact.html')}">Contact &amp; Mega-Depots</a></li>
                    <li><a href="${pageUrl('system-maintenance.html')}">System Maintenance</a></li>
                  </ul>
                </div>

                <div class="footer-col">
                  <div class="footer-col__title"><span>03</span> Client Access</div>
                  <ul class="footer-links">
                    <li><a href="${pageUrl('login.html')}">Operator Login</a></li>
                    <li><a href="${pageUrl('signup.html')}">Register Enterprise Account</a></li>
                    <li><a href="${pageUrl('user-dashboard.html')}">Customer Dashboard</a></li>
                    <li><a href="${pageUrl('admin-dashboard.html')}">Admin Operations Center</a></li>
                  </ul>
                </div>
              </nav>
            </div>

            <div class="footer-bulletin">
              <div class="footer-bulletin__copy">
                <span class="eyebrow">Dispatch Bulletin</span>
                <p>Monthly fleet availability, rate movements, and depot expansions — transmitted directly from the operations desk.</p>
              </div>
              <form class="footer-subscribe" data-footer-bulletin autocomplete="off" novalidate>
                <label class="sr-only" for="footerBulletinEmail">Email address for dispatch bulletin</label>
                <input id="footerBulletinEmail" name="email" type="email" autocomplete="off" placeholder="operator@equiplease.io" required>
                <button type="submit" class="btn btn--primary btn--sm">Subscribe <span aria-hidden="true">→</span></button>
              </form>
            </div>

            <div class="footer-bottom">
              <div class="footer-bottom__legal">
                <span>© 2026 EquipLease Industrial Technologies</span>
                <span aria-hidden="true">//</span>
                <span>All Rights Reserved</span>
              </div>
              <div class="footer-bottom__meta">
                <span class="footer-health"><span class="footer-health__dot" aria-hidden="true"></span> All Systems Nominal</span>
                <span>ISO 9001:2015</span>
                <a href="${pageUrl('maintenance.html')}">Support</a>
              </div>
            </div>
          </div>
        </div>
        <div class="footer-watermark" aria-hidden="true">EQUIPLEASE</div>
      `;

      const bulletin = mount.querySelector('[data-footer-bulletin]');
      bulletin?.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = bulletin.querySelector('input[type="email"]');
        const email = input?.value.trim() || '';
        if (!input || !email || !input.checkValidity()) {
          this.toast('Enter a valid operator email for the dispatch bulletin.');
          input?.focus();
          return;
        }
        const safeEmail = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|protonmail|proton|rediffmail)\./i.test(email)
          ? 'operator@equiplease.io'
          : email;
        this.toast(`Dispatch bulletin linked to ${safeEmail}.`);
        bulletin.reset();
      });
    },

    initStickyHeaderState() {
      const header = document.getElementById('siteHeader');
      if (!header) return;
      const update = () => header.classList.toggle('is-scrolled', window.scrollY > 18);
      update();
      window.addEventListener('scroll', update, { passive: true });
    },

    initDashboardSidebar() {
      const sidebar = document.querySelector('.dash-sidebar');
      if (!sidebar) return;

      const links = [...sidebar.querySelectorAll('.dash-nav-link[href^="#"]')];
      const pairs = links
        .map((link) => {
          const target = document.getElementById(link.getAttribute('href').slice(1));
          return target ? { link, target } : null;
        })
        .filter(Boolean);
      if (!pairs.length) return;

      const header = document.querySelector('.site-header');
      let manualLockLink = null;
      let manualTargetY = null;
      let lockTimer = null;

      const clearManualLock = () => {
        manualLockLink = null;
        manualTargetY = null;
        clearTimeout(lockTimer);
      };

      const setActive = (active) => {
        links.forEach((link) => {
          const on = link === active;
          link.classList.toggle('is-active', on);
          if (on) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      };

      const update = () => {
        if (manualLockLink) {
          if (manualTargetY !== null && Math.abs(window.scrollY - manualTargetY) <= 4) {
            const locked = manualLockLink;
            clearManualLock();
            setActive(locked);
          }
          return;
        }
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        if (maxScroll > 20 && window.scrollY >= maxScroll - 16) {
          setActive(pairs[pairs.length - 1].link);
          return;
        }
        const threshold = Math.max((header?.offsetHeight || 76) + 48, Math.round(window.innerHeight * 0.32));
        let active = pairs[0].link;
        pairs.forEach(({ link, target }) => {
          const section = target.closest('section') || target;
          if (section.getBoundingClientRect().top <= threshold) active = link;
        });
        setActive(active);
      };

      pairs.forEach(({ link, target }, idx) => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          const section = target.closest('section') || target;
          const offset = (header?.offsetHeight || 76) + 18;
          const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          const isFirstDesktop = idx === 0 && window.innerWidth > 1024;
          const rawDestY = isFirstDesktop
            ? 0
            : Math.max(0, section.getBoundingClientRect().top + window.scrollY - offset);
          const destY = Math.min(maxScroll, rawDestY);

          manualLockLink = link;
          manualTargetY = destY;
          setActive(link);
          clearTimeout(lockTimer);
          lockTimer = setTimeout(() => {
            const locked = manualLockLink;
            clearManualLock();
            if (locked) setActive(locked);
          }, 1600);

          window.scrollTo({ top: destY, behavior: 'smooth' });
          if (history.replaceState) {
            history.replaceState(null, '', link.getAttribute('href'));
          }
        });
      });

      const applyHashActive = () => {
        const hash = window.location.hash;
        if (!hash) return false;
        const hp = pairs.find((p) => p.link.getAttribute('href') === hash);
        if (!hp) return false;
        manualLockLink = hp.link;
        manualTargetY = null;
        setActive(hp.link);
        clearTimeout(lockTimer);
        lockTimer = setTimeout(clearManualLock, 900);
        return true;
      };

      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('scrollend', () => {
        if (!manualLockLink) return;
        const locked = manualLockLink;
        clearManualLock();
        setActive(locked);
      }, { passive: true });
      window.addEventListener('resize', update);
      window.addEventListener('hashchange', applyHashActive);

      if (!applyHashActive()) {
        update();
      }
    },

    initBackToTop() {
      let btn = document.getElementById('backToTopBtn');
      if (!btn) {
        btn = document.createElement('button');
        btn.id = 'backToTopBtn';
        btn.type = 'button';
        btn.className = 'back-to-top';
        btn.setAttribute('aria-label', 'Scroll back to top');
        btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="18 15 12 9 6 15"/></svg>`;
        document.body.appendChild(btn);
      }
      const toggle = () => btn.classList.toggle('is-visible', window.scrollY > 420);
      toggle();
      window.addEventListener('scroll', toggle, { passive: true });
      btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    },

    ensureToastStack() {
      if (!document.getElementById('toastStack')) {
        const stack = document.createElement('div');
        stack.id = 'toastStack';
        stack.className = 'toast-stack';
        stack.setAttribute('aria-live', 'polite');
        document.body.appendChild(stack);
      }
    },

    toast(message) {
      this.ensureToastStack();
      const stack = document.getElementById('toastStack');
      const item = document.createElement('div');
      item.className = 'toast';
      item.textContent = message;
      stack.appendChild(item);
      setTimeout(() => {
        item.style.opacity = '0';
        item.style.transform = 'translateX(18px)';
        item.style.transition = 'all 220ms ease';
        setTimeout(() => item.remove(), 240);
      }, 3600);
    },

    initAccordions() {
      document.addEventListener('click', (e) => {
        const trigger = e.target.closest('.accordion-trigger');
        if (!trigger) return;
        const item = trigger.closest('.accordion-item');
        const panel = item?.querySelector('.accordion-panel');
        if (!item || !panel) return;
        const willOpen = !item.classList.contains('is-open');
        item.classList.toggle('is-open', willOpen);
        trigger.setAttribute('aria-expanded', String(willOpen));
        panel.style.maxHeight = willOpen ? `${panel.scrollHeight + 24}px` : '0px';
      });
    },

    initTabs() {
      document.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-tab-target]');
        if (!btn) return;
        const group = btn.closest('[data-tab-group]') || document;
        const targetId = btn.dataset.tabTarget;
        group.querySelectorAll('[data-tab-target]').forEach(b => {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-selected', String(b === btn));
        });
        group.querySelectorAll('[data-tab-panel]').forEach(p => {
          p.classList.toggle('is-active', p.dataset.tabPanel === targetId);
        });
      });
    },

    statusClass(status) {
      const s = String(status || '').toLowerCase();
      if (s === 'available' || s === 'approved' || s === 'active' || s === 'paid') return 'status-pill--available';
      if (s === 'on site' || s === 'pending review' || s === 'due net-15') return 'status-pill--rented';
      if (s === 'maintenance' || s === 'declined') return 'status-pill--maint';
      return 'status-pill--reserved';
    },

    renderEquipmentCard(item) {
      const store = getStore();
      return `
        <article class="equip-card" data-tilt-card>
          <div class="equip-card__media">
            <img src="${item.image}" alt="${item.name}" loading="lazy" decoding="async">
            <div class="equip-card__overlay">
              <div class="equip-card__top">
                <span class="equip-card__sku">${item.sku}</span>
                <span class="status-pill ${this.statusClass(item.status)}">${item.status}</span>
              </div>
              <span class="spec-badge" style="align-self:flex-start;">${item.depot}</span>
            </div>
          </div>
          <div class="equip-card__body">
            <div>
              <div class="equip-card__cat">${item.category} // ${item.brand}</div>
              <h3 class="equip-card__title">${item.name}</h3>
            </div>
            <div class="equip-card__specs">
              <div class="equip-card__spec">
                <span>Weight</span>
                <strong>${item.specs.weight}</strong>
              </div>
              <div class="equip-card__spec">
                <span>Output</span>
                <strong>${item.specs.power}</strong>
              </div>
              <div class="equip-card__spec">
                <span>Capacity</span>
                <strong>${item.specs.capacity}</strong>
              </div>
            </div>
            <div class="equip-card__foot">
              <div class="equip-card__price">
                <strong>${store.formatMoney(item.dailyRate)}</strong>
                <span>PER DAY // ${store.formatMoney(item.monthlyRate)}/MO</span>
              </div>
              <div style="display:flex;gap:0.45rem;">
                <a href="${pageUrl('equipment-details.html')}?id=${encodeURIComponent(item.id)}" class="btn btn--metal btn--sm">Specs</a>
                <a href="${pageUrl('quote.html')}?equipment=${encodeURIComponent(item.id)}" class="btn btn--primary btn--sm">Lease</a>
              </div>
            </div>
          </div>
        </article>
      `;
    }
  };

  window.EquipLease = window.EquipLease || {};
  window.EquipLease.UI = UI;
  window.EquipLease.URL = { page: pageUrl };
})();
