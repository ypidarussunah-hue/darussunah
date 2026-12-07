/* ==========================================================================
   LP3H Darussunah — Vanilla JS (Zero Dependency, Accessible)
   Menu, navigasi aktif, reveal, angka statistik, filter galeri, lightbox, FAQ.
   ========================================================================== */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------- Header & menu ---------------------------- */
  const header = $('#siteHeader');
  const nav = $('#primaryNav');
  const navToggle = $('#navToggle');

  const closeMenu = (restoreFocus = false) => {
    if (!nav || !navToggle || !nav.classList.contains('is-open')) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Buka menu');
    if (restoreFocus) navToggle.focus();
  };

  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    });
    nav.addEventListener('click', (e) => {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu(true);
    });
    document.addEventListener('click', (e) => {
      if (header && !header.contains(e.target)) closeMenu();
    });
  }

  if (header) {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        header.classList.toggle('is-scrolled', window.scrollY > 16);
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* --------------------------- Navigasi aktif ----------------------------- */
  const navLinks = $$('#primaryNav a');
  const sections = $$('main section[id]');
  if ('IntersectionObserver' in window && navLinks.length && sections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      navLinks.forEach((link) => {
        const active = link.getAttribute('href') === `#${visible.target.id}`;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-20% 0px -62% 0px', threshold: [0.05, 0.3, 0.6] });
    sections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------- Reveal saat di-scroll ------------------------ */
  const revealItems = $$('.reveal');
  if (revealItems.length && 'IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-in'));
  }

  /* --------------------------- Angka statistik ---------------------------- */
  const counters = $$('.count');
  const formatNumber = (value) => new Intl.NumberFormat('id-ID').format(value);

  const runCounter = (el) => {
    const target = Number(el.dataset.target || 0);
    if (!target) return;
    if (reduceMotion) {
      el.textContent = formatNumber(target);
      return;
    }
    const duration = 1200;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatNumber(Math.round(target * eased));
      if (progress < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  };

  if (counters.length && 'IntersectionObserver' in window) {
    const countObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach((counter) => countObserver.observe(counter));
  }

  /* ----------------------------- Filter galeri ---------------------------- */
  const tabs = $$('.gallery-tabs [data-filter]');
  const shots = $$('#galleryGrid .shot');
  const visibleShots = () => shots.filter((shot) => !shot.hidden);

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      tabs.forEach((item) => {
        const selected = item === tab;
        item.classList.toggle('is-active', selected);
        item.setAttribute('aria-selected', String(selected));
      });
      shots.forEach((shot) => {
        shot.hidden = filter !== 'semua' && shot.dataset.cat !== filter;
      });
    });
  });

  /* -------------------------------- Lightbox ------------------------------ */
  const lightbox = $('#lightbox');
  const lbImage = $('#lbImage');
  const lbCaption = $('#lbCaption');
  const lbCount = $('#lbCount');

  if (lightbox && lbImage && lbCaption && lbCount) {
    const lbClose = $('.lb-close', lightbox);
    const lbPrev = $('.lb-prev', lightbox);
    const lbNext = $('.lb-next', lightbox);
    const lbControls = [lbClose, lbPrev, lbNext].filter(Boolean);
    let current = 0;
    let lastTrigger = null;

    const renderSlide = () => {
      const list = visibleShots();
      if (!list.length) return;
      current = (current + list.length) % list.length;
      const shot = list[current];
      const img = $('img', shot);
      lbImage.src = shot.dataset.full || (img ? img.src : '');
      lbImage.alt = img ? img.alt : '';
      lbCaption.textContent = shot.dataset.caption || (img ? img.alt : '');
      lbCount.textContent = `${current + 1} / ${list.length}`;
    };

    const openLightbox = (shot) => {
      const list = visibleShots();
      if (!list.length) return;
      lastTrigger = shot;
      current = Math.max(list.indexOf(shot), 0);
      renderSlide();
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      if (lbClose) lbClose.focus();
    };

    const closeLightbox = () => {
      lightbox.hidden = true;
      document.body.style.overflow = '';
      lbImage.removeAttribute('src');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
      lastTrigger = null;
    };

    shots.forEach((shot) => {
      shot.addEventListener('click', () => openLightbox(shot));
    });

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', () => { current -= 1; renderSlide(); });
    if (lbNext) lbNext.addEventListener('click', () => { current += 1; renderSlide(); });

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        current -= 1;
        renderSlide();
      } else if (e.key === 'ArrowRight') {
        current += 1;
        renderSlide();
      } else if (e.key === 'Tab' && lbControls.length > 1) {
        const first = lbControls[0];
        const last = lbControls[lbControls.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ----------------------------------- FAQ -------------------------------- */
  const faqItems = $$('.faq-item');
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ------------------------ Sticky bar dekat footer ----------------------- */
  const mobileBar = $('#mobileBar');
  const footer = $('.site-footer');
  if (mobileBar && footer && 'IntersectionObserver' in window) {
    const barObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        mobileBar.classList.toggle('is-hidden', entry.isIntersecting);
      });
    }, { threshold: 0.12 });
    barObserver.observe(footer);
  }

  /* -------------------------------- Tahun --------------------------------- */
  const year = $('#copyright-year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
