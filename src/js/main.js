/* Site behaviour: mobile menu, light/dark theme, reading progress, tag filter + search */
(function () {
  const root = document.documentElement;

  /* Mobile menu */
  const menuBtn = document.querySelector('.menu-toggle');
  const nav = document.getElementById('site-nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
    });
  }

  /* Theme toggle */
  const themeBtn = document.querySelector('.theme-toggle');
  function applyTheme(theme) {
    root.dataset.theme = theme;
    if (themeBtn) themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
  applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* Reading progress bar (post pages) */
  const bar = document.getElementById('progress');
  if (bar) {
    let ticking = false;
    const update = () => {
      const max = root.scrollHeight - root.clientHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(root.scrollTop / max, 1) : 0) + ')';
      ticking = false;
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* Writings page: filter the already-rendered list by tag and search text */
  const list = document.querySelector('[data-filter-list]');
  if (list) {
    const items = [...list.children];
    const status = document.getElementById('status');
    const chips = document.querySelectorAll('.chip');
    const search = document.getElementById('search');
    let tag = 'All', query = '';
    const apply = () => {
      let shown = 0;
      items.forEach((li) => {
        const ok = (tag === 'All' || li.dataset.tag === tag) && (!query || li.textContent.toLowerCase().includes(query));
        li.hidden = !ok;
        if (ok) shown++;
      });
      status.textContent = shown ? shown + (shown === 1 ? ' post' : ' posts') : 'Nothing matches yet. Try another tag or a different word.';
    };
    chips.forEach((btn) => btn.addEventListener('click', () => {
      tag = btn.dataset.tag;
      chips.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      apply();
    }));
    if (search) search.addEventListener('input', () => { query = search.value.trim().toLowerCase(); apply(); });
  }
})();
