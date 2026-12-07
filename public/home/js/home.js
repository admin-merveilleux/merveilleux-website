// Accueil V2 — interactions légères, sans dépendance.
(() => {
  const root = document.documentElement;

  // Manifeste : les mots s'allument au fil du scroll
  const p = document.querySelector('[data-reveal]');
  if (p) {
    const words = [];
    [...p.childNodes].forEach(node => {
      if (node.nodeType === 3) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s); words.push(s);
        });
        node.replaceWith(frag);
      } else { node.classList.add('w'); words.push(node); }
    });
    const update = () => {
      const r = p.getBoundingClientRect(), vh = innerHeight;
      const prog = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
      const n = Math.round(prog * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    };
    addEventListener('scroll', update, { passive: true }); addEventListener('resize', update); update();
  }

  // Avant / Après (une version par onglet : tableur pour « J'ai une idée », produit pour « J'ai déjà un produit »)
  document.querySelectorAll('.ba').forEach(ba => {
    const range = ba.querySelector('.ba-range');
    if (!range) return;
    const set = () => ba.style.setProperty('--pos', range.value + '%');
    range.addEventListener('input', set); set();
  });
  const variants = [...document.querySelectorAll('.ba-variant')];
  const showVariant = path => variants.forEach(v => { v.hidden = v.dataset.path !== path; });

  // Onglets « Où en êtes-vous ? »
  const tabs = [...document.querySelectorAll('.paths-tabs [role="tab"]')];
  const select = tab => tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    if (on) showVariant(t.id === 't-produit' ? 'ameliorer' : 'creer');
  });
  // Rubrique visitée pendant la visite (voir pages.js) : on ouvre « J'ai déjà un produit » si c'est elle.
  const PATH = 'mx-path';
  const savePath = (v) => { try { sessionStorage.setItem(PATH, v); } catch {} };
  let saved; try { saved = sessionStorage.getItem(PATH); } catch {}
  const produit = tabs.find(t => t.id === 't-produit');
  if (saved === 'ameliorer' && produit) select(produit);
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { select(t); savePath(t.id === 't-produit' ? 'ameliorer' : 'creer'); });
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      select(next); next.focus();
    });
  });
})();
