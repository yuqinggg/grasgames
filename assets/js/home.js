(() => {
  const hero = document.querySelector('.hero');
  const homeTab = document.querySelector('.home-tab');
  const scroller = document.querySelector('.hero__scroll');
  const panels = [...document.querySelectorAll('.panel')];
  const nav = document.querySelector('.nav');
  const navToggle = document.querySelector('.nav__toggle');
  const modal = document.querySelector('.modal');
  const baseTitle = document.title;
  const slugs = panels.map((p) => p.dataset.slug);
  let active = null;

  // Reading panels are one long scroll: down fills the screen, up brings the tabs back.
  const page = document.querySelector('.homepage');
  const setReading = (on) => page.classList.toggle('homepage--reading', on);
  document.querySelectorAll('.panel__content--scroll').forEach((reader) => {
    let lastTop = 0;
    reader.addEventListener('scroll', () => {
      // a late scroll from a tab being left (e.g. via its Contact link) must not hide the next one's tabs
      if (!reader.parentElement.classList.contains('panel--open')) return;
      const top = reader.scrollTop;
      const atEnd = top >= reader.scrollHeight - reader.clientHeight - 2;
      // the fade and arrow go once scrolling starts (or if there is nothing to scroll)
      reader.parentElement.classList.toggle('panel--scrolled', top > 8 || atEnd);
      reader.parentElement.classList.toggle('panel--below-top', top > 8); // shows the top fade
      if (top > 0 && Math.abs(top - lastTop) < 6) return;
      const down = top > lastTop;
      lastTop = top;
      // growing to full screen can pull scrollTop back at the very end; that isn't an upward scroll
      if (down && top > 24) setReading(true);
      else if (top <= 0 || (!down && !atEnd)) setReading(false);
    }, { passive: true });
  });

  const setActive = (index) => {
    active = index;
    setReading(false);
    const reader = panels[index]?.querySelector('.panel__content--scroll');
    if (reader) reader.scrollTop = 0; // reopen from the top
    scroller.scrollTo({ top: 0, behavior: 'instant' });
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

  // the about text sits below the first screen of the hero; CSS scroll-behavior does the smoothing
  const about = document.querySelector('.hero__about');
  document.querySelector('[data-info]').addEventListener('click', () => {
    scroller.scrollTo({ top: about.offsetTop });
    about.focus({ preventScroll: true });
  });

  // CSS snap alone springs back from a small scroll, so any nudge jumps to the other screen
  const canJump = (down, from) => (down ? from < about.offsetTop - 1 : from > 0 && from <= about.offsetTop + 1);
  const jump = (down) => scroller.scrollTo({ top: down ? about.offsetTop : 0 });
  scroller.addEventListener('wheel', (e) => {
    if (e.ctrlKey || !e.deltaY || !canJump(e.deltaY > 0, scroller.scrollTop)) return;
    e.preventDefault();
    jump(e.deltaY > 0);
  }, { passive: false });
  let touch;
  scroller.addEventListener('touchstart', (e) => { touch = { y: e.touches[0].clientY, top: scroller.scrollTop }; }, { passive: true });
  scroller.addEventListener('touchend', (e) => {
    const moved = touch.y - e.changedTouches[0].clientY;
    if (Math.abs(moved) > 20 && canJump(moved > 0, touch.top)) jump(moved > 0);
  }, { passive: true });

  // Mascot pupil follows the pointer; on touch it follows the last tap/drag, then settles back.
  // On mobile it also looks around at random whenever it isn't being touched.
  const eye = document.querySelector('.mascot__eye');
  const pupil = document.querySelector('.mascot__pupil');
  const wanders = window.matchMedia('(max-width: 768px) and (prefers-reduced-motion: no-preference)');
  let idle;
  const rest = () => {
    clearTimeout(idle);
    if (!wanders.matches) { pupil.style.transform = ''; return; }
    const angle = Math.random() * 2 * Math.PI;
    const reach = Math.random() * 50;
    pupil.style.transform = `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach}px)`;
    idle = setTimeout(rest, 600 + Math.random() * 1800);
  };
  const lookAt = (x, y) => {
    const r = eye.getBoundingClientRect();
    const dx = x - (r.left + r.width / 2);
    const dy = y - (r.top + r.height / 2);
    const dist = Math.hypot(dx, dy) || 1;
    const reach = 50 * Math.min(1, dist / 80); // SVG user units: eye hole r≈150, pupil r=67
    pupil.style.transform = `translate(${(dx / dist) * reach}px, ${(dy / dist) * reach}px)`;
  };
  const follow = (e) => {
    lookAt(e.clientX, e.clientY);
    clearTimeout(idle);
    if (e.pointerType !== 'mouse' || wanders.matches) idle = setTimeout(rest, 1500);
  };
  document.addEventListener('pointermove', follow);
  document.addEventListener('pointerdown', follow);
  wanders.addEventListener('change', rest);
  rest();

  setActive(fromHash());
})();
