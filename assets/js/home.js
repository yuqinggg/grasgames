(() => {
  const hero = document.querySelector('.hero');
  const homeTab = document.querySelector('.home-tab');
  const panels = [...document.querySelectorAll('.panel')];
  const nav = document.querySelector('.nav');
  const navToggle = document.querySelector('.nav__toggle');
  const modal = document.querySelector('.modal');
  const baseTitle = document.title;
  const slugs = panels.map((p) => p.dataset.slug);
  let active = null;

  const setActive = (index) => {
    active = index;
    hero.classList.toggle('hero--collapsed', index !== null);
    homeTab.hidden = index === null;
    document.title = index === null ? baseTitle : `${panels[index].querySelector('.panel__label').textContent} — Gras Games`;
    panels.forEach((panel, i) => {
      const open = i === index;
      panel.classList.toggle('panel--open', open);
      panel.querySelector('.panel__tab').setAttribute('aria-expanded', open);
      panel.querySelector('.panel__symbol').textContent = open ? '−' : '+';
      panel.querySelector('.panel__content').inert = !open;
    });
  };

  // Hash keeps the open section linkable and the back button working, and still works from file://.
  const go = (index) => {
    if (index === active) return;
    history.pushState(null, '', index === null ? location.pathname + location.search : `#${slugs[index]}`);
    setActive(index);
  };
  const fromHash = () => {
    const i = slugs.indexOf(location.hash.slice(1));
    return i < 0 ? null : i;
  };
  window.addEventListener('popstate', () => setActive(fromHash()));

  const setMenu = (open) => {
    nav.classList.toggle('nav--open', open);
    navToggle.setAttribute('aria-expanded', open);
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  panels.forEach((panel, i) =>
    panel.querySelector('.panel__tab').addEventListener('click', () => go(active === i ? null : i)));
  document.querySelectorAll('[data-panel]').forEach((el) =>
    el.addEventListener('click', () => { go(Number(el.dataset.panel)); setMenu(false); }));
  document.querySelectorAll('[data-home]').forEach((el) =>
    el.addEventListener('click', (e) => { e.preventDefault(); go(null); }));
  document.querySelectorAll('[data-pick]').forEach((el) => el.addEventListener('click', () => modal.showModal()));

  navToggle.addEventListener('click', () => setMenu(!nav.classList.contains('nav--open')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  modal.querySelector('.modal__close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', (e) => {
    const r = modal.getBoundingClientRect();
    const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (e.target === modal && outside) modal.close();
  });

  // Mascot pupil follows the pointer; on touch it follows the last tap/drag, then settles back.
  const eye = document.querySelector('.mascot__eye');
  const pupil = document.querySelector('.mascot__pupil');
  let settle;
  const lookAt = (x, y) => {
    const r = eye.getBoundingClientRect();
    const dx = x - (r.left + r.width / 2);
    const dy = y - (r.top + r.height / 2);
    const dist = Math.hypot(dx, dy) || 1;
    const reach = 50 * Math.min(1, dist / 80); // SVG user units: eye hole r≈150, pupil r=67
    pupil.style.transform = `translate(${(dx / dist) * reach}px, ${(dy / dist) * reach}px)`;
  };
  document.addEventListener('pointermove', (e) => {
    lookAt(e.clientX, e.clientY);
    if (e.pointerType !== 'mouse') {
      clearTimeout(settle);
      settle = setTimeout(() => { pupil.style.transform = ''; }, 1500);
    }
  });
  document.addEventListener('pointerdown', (e) => lookAt(e.clientX, e.clientY));

  setActive(fromHash());
})();
