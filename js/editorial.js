/* ==========================================================================
   EquipLease — Editorial Parallax Photography & Typography Mask Motion
   Standalone enhancement module (does NOT modify WebGL/3D engine files).
   ========================================================================== */

(() => {
  'use strict';

  const prefersReduced = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initTextMasks() {
    const targets = document.querySelectorAll('[data-text-mask]');
    if (!targets.length) return;

    targets.forEach((el) => {
      if (!el.querySelector('.mask-line')) {
        const inner = el.innerHTML;
        el.innerHTML = `<span class="mask-line">${inner}</span>`;
      }
    });

    if (prefersReduced() || !('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('is-mask-visible'));
      return;
    }

    const vh = window.innerHeight || 900;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-mask-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });

    targets.forEach((el) => {
      if (el.getBoundingClientRect().top < vh * 1.05) {
        el.classList.add('is-mask-visible');
      } else {
        obs.observe(el);
      }
    });
  }

  function initBackgroundParallax() {
    const layers = document.querySelectorAll('[data-bg-parallax]');
    if (!layers.length || prefersReduced()) return;

    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight || 900;
      const isMobile = window.innerWidth < 768;
      const amp = isMobile ? 16 : 38;

      layers.forEach((layer) => {
        const section = layer.closest('section') || layer;
        const rect = section.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) return;
        const progress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        const shift = Math.max(-amp, Math.min(amp, -progress * amp));
        layer.style.setProperty('--bg-py', `${shift.toFixed(1)}px`);
      });
    };

    update();
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTextMasks();
    initBackgroundParallax();
  });
})();
