document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('[data-testid="site-header"]');
  const menuButton = document.querySelector('[data-testid="mobile-menu-toggle"]');

  if (header && menuButton) {
    const menu = document.createElement('nav');
    menu.className = 'standalone-mobile-menu';
    menu.setAttribute('aria-label', 'Menu seluler');
    menu.innerHTML = `
      <a href="#hero">Beranda</a>
      <a href="#profil">Profil LP3H</a>
      <a href="#layanan">Layanan</a>
      <a href="#aktivitas">Aktivitas</a>
      <a href="#galeri">Galeri</a>
      <a href="#tim">Edukasi</a>
      <a href="#faq">FAQ</a>
      <div class="mobile-menu-actions">
        <a target="_blank" rel="noopener noreferrer" href="https://halalgratis.netlify.app/">Daftar Halal</a>
        <a class="gold" target="_blank" rel="noopener noreferrer" href="https://daftarp3hdarussunah.netlify.app/">Daftar P3H</a>
      </div>`;
    header.appendChild(menu);

    const closeMenu = () => {
      menu.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Buka menu');
    };

    menuButton.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Tutup menu' : 'Buka menu');
    });
    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
    document.addEventListener('click', (event) => {
      if (!header.contains(event.target)) closeMenu();
    });
  }

  const tabs = [...document.querySelectorAll('[data-testid="gallery-filter-group"] button')];
  const cards = [...document.querySelectorAll('[data-testid="gallery-grid"] article')];
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    const label = tab.textContent.trim();
    tabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle('gallery-tab-active', selected);
      item.setAttribute('aria-selected', String(selected));
    });
    cards.forEach((card) => {
      const category = card.querySelector('.gallery-overlay span')?.textContent || '';
      card.hidden = label !== 'Semua' && !category.includes(label === 'Sertifikat' ? 'Sertifikat' : label);
    });
  }));

  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = [...document.querySelectorAll('[data-testid="desktop-navigation"] a')];
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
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
    }, { rootMargin: '-25% 0px -60% 0px', threshold: [0.05, 0.25, 0.5] });
    sections.forEach((section) => sectionObserver.observe(section));
  }

  const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 16);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  document.querySelectorAll('.faq-item').forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      document.querySelectorAll('.faq-item[open]').forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  const year = document.getElementById('copyright-year');
  if (year) year.textContent = String(new Date().getFullYear());
});
