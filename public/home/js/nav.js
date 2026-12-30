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
    btn.setAttribute('aria-label', (open ? btn.dataset.labelClose : btn.dataset.labelOpen) || '');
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

/* Sélecteurs de langue (haut) et de pays (footer) : menus déroulants. */
[['.lang-switch', '.lang-switch-btn', '.lang-switch-menu'], ['.country-switch', '.country-switch-btn', '.country-switch-menu']].forEach(([r, b, m]) => {
  const root = document.querySelector(r);
  const btn = root && root.querySelector(b);
  const menu = root && root.querySelector(m);
  if (!btn || !menu) return;
  const set = (open) => { menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', () => set(menu.hidden));
  document.addEventListener('click', (e) => { if (!root.contains(e.target)) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
});

/* Bandeau de suggestion de pays : on propose la bonne version du site, on ne redirige jamais. */
(() => {
  const bar = document.querySelector('.geo-banner');
  if (!bar) return;
  const current = bar.dataset.market;
  const KEY = 'mx-market';
  let data; try { data = JSON.parse(bar.dataset.geo); } catch { return; }
  // Choix d'interface gardé dans le navigateur seulement (rien n'est envoyé au serveur) : exempté de consentement.
  const remember = (m) => { try { localStorage.setItem(KEY, m); } catch {} };
  // Ancien cookie (versions précédentes du site) : on l'efface.
  if (document.cookie.includes(KEY + '=')) document.cookie = `${KEY}=;path=/;max-age=0`;
  // Un choix explicite (bandeau, sélecteur de langue ou de pays) est retenu et n'est plus jamais contredit.
  document.querySelectorAll('[data-market]').forEach((a) => a.tagName === 'A' && a.addEventListener('click', () => remember(a.dataset.market)));
  let chosen; try { chosen = localStorage.getItem(KEY); } catch {}
  if (chosen) return;
  const speaksFr = (navigator.languages || [navigator.language]).some((l) => /^fr\b/i.test(l || ''));
  // Pays déduit du fuseau horaire du navigateur : aucun appel au serveur, aucune adresse IP utilisée.
  const US = /^(US\/.+|Pacific\/Honolulu|America\/(New_York|Detroit|Louisville|Indianapolis|Fort_Wayne|(Kentucky|Indiana|North_Dakota)\/.+|Chicago|Menominee|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak))$/;
  const CA = /^(Canada\/.+|America\/(Toronto|Montreal|Halifax|Glace_Bay|Moncton|Goose_Bay|St_Johns|Blanc-Sablon|Winnipeg|Regina|Swift_Current|Edmonton|Cambridge_Bay|Yellowknife|Inuvik|Vancouver|Dawson_Creek|Fort_Nelson|Creston|Whitehorse|Dawson|Iqaluit|Pangnirtung|Rankin_Inlet|Resolute|Coral_Harbour|Atikokan|Nipigon|Thunder_Bay|Rainy_River))$/;
  const countryOf = (zone) => {
    if (zone === 'Europe/Paris' || zone === 'Europe/Monaco') return 'FR';
    if (zone === 'Europe/Brussels') return 'BE';
    if (zone === 'Europe/Zurich') return 'CH';
    if (US.test(zone)) return 'US';
    if (CA.test(zone)) return 'CA';
    // Fuseau absent ou neutre (UTC : robots, navigateurs qui masquent leur position) : on ne propose rien.
    return /^[A-Z][A-Za-z]+\/.+/.test(zone) && !zone.startsWith('Etc/') ? 'INT' : '';
  };
  const pick = (country) => {
    switch (country) {
      // Les textes disent « Vous êtes en France ? » ou « Are you outside France? » : on se tait quand ce serait faux.
      case 'FR': return speaksFr ? 'fr-FR' : null;
      case 'BE': return speaksFr ? 'fr-BE' : 'en';
      case 'CH': return speaksFr ? 'fr-CH' : 'en-CH';
      // Le Québec partage son fuseau avec l'Ontario : c'est la langue du navigateur qui tranche.
      case 'CA': return speaksFr ? 'fr-CA' : 'en-CA';
      case 'US': return 'en-US';
      case 'INT': return speaksFr ? null : 'en';
      default: return null;
    }
  };
  // ?geo=BE (FR, CH, CA, US, INT) force le pays, pour tester le bandeau.
  let zone = ''; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch {}
  const target = pick(new URLSearchParams(location.search).get('geo') || countryOf(zone));
  if (!target || target === current || !data[target]) return;
  const d = data[target];
  bar.lang = d.lang;
  bar.querySelector('.geo-banner-text').textContent = d.text;
  const cta = bar.querySelector('.geo-banner-cta');
  cta.textContent = d.cta; cta.href = d.href; cta.hreflang = d.lang;
  cta.addEventListener('click', () => remember(target));
  const stay = bar.querySelector('.geo-banner-stay');
  stay.textContent = d.stay;
  stay.addEventListener('click', () => { remember(current); bar.hidden = true; });
  bar.hidden = false;
})();
