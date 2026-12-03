/* Menu mobile : ouvre/ferme le panneau de liens sous 1025 px. */
(() => {
  const nav = document.querySelector('.nav');
  const btn = nav && nav.querySelector('.nav-toggle');
  if (!btn) return;
  // Lien de la rubrique en cours
  const here = location.pathname.replace(/\/$/, '');
  nav.querySelectorAll('.nav-links > a').forEach((a) => {
    const href = a.getAttribute('href');
    if (href && href !== '/' && (here === href || here.startsWith(href + '/'))) a.setAttribute('aria-current', 'page');
  });
  const set = (open) => {
    nav.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  };
  btn.addEventListener('click', () => set(!nav.classList.contains('is-open')));
  nav.querySelector('.nav-links').addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  matchMedia('(min-width: 1025px)').addEventListener('change', (e) => { if (e.matches) set(false); });
})();

/* Contrôles segmentés (.seg) : la pastille suit l'onglet actif. */
(() => {
  const place = (seg, animate) => {
    const on = seg.querySelector('[aria-selected="true"]');
    if (!on) return;
    seg.style.setProperty('--seg-x', on.offsetLeft + 'px');
    seg.style.setProperty('--seg-w', on.offsetWidth + 'px');
    seg.dataset.ready = animate ? 'on' : 'init';
  };
  document.querySelectorAll('.seg').forEach((seg) => {
    place(seg, false);
    requestAnimationFrame(() => requestAnimationFrame(() => { seg.dataset.ready = 'on'; }));
    seg.querySelectorAll('[role="tab"]').forEach((b) =>
      new MutationObserver(() => place(seg, true)).observe(b, { attributes: true, attributeFilter: ['aria-selected'] }));
    new ResizeObserver(() => place(seg, false)).observe(seg);
    document.fonts && document.fonts.ready.then(() => place(seg, false));
  });
})();
