/*
 * Consentement (RGPD) : statistiques Umami et mémoire de la rubrique qui intéresse le visiteur.
 * Chargé dans <head> avant les autres scripts : il expose window.mx (consent, path).
 *
 *   - Rien n'est chargé ni retenu durablement avant l'accord du visiteur.
 *   - « Refuser » aussi simple et visible qu'« Accepter ». Le choix est gardé 6 mois puis redemandé.
 *   - Le choix se modifie à tout moment depuis le lien « Cookies » du pied de page.
 */
(() => {
  const CONSENT = 'mx-consent';
  const PATH = 'mx-path';
  const MONTHS_6 = 1000 * 60 * 60 * 24 * 182;
  const UMAMI = { src: 'https://stats.merveilleux.design/script.js', id: '9c777a70-5d66-4490-8162-078acb1e6ec1', domains: 'www.merveilleux.design,merveilleux.design' };

  const ls = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
    del: (k) => { try { localStorage.removeItem(k); } catch {} },
  };
  const ss = {
    get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} },
  };

  /** 'granted', 'denied' ou null (pas encore choisi, ou choix expiré). */
  const state = () => {
    try {
      const c = JSON.parse(ls.get(CONSENT) || 'null');
      if (!c || Date.now() - c.ts > MONTHS_6) return null;
      return c.analytics ? 'granted' : 'denied';
    } catch { return null; }
  };

  /* Rubrique qui intéresse le visiteur (« creer » ou « ameliorer ») : pour ouvrir le bon onglet.
     Pendant la visite : sessionStorage. D'une visite à l'autre : localStorage, seulement après accord. */
  const path = {
    save(v) {
      ss.set(PATH, v);
      if (state() === 'granted') ls.set(PATH, v);
    },
    get() {
      return ss.get(PATH) || (state() === 'granted' ? ls.get(PATH) : null);
    },
  };

  /* « Ne pas me compter » : l'équipe ouvre une fois /?mx-ignore sur chaque appareil. Le drapeau reste
     dans le navigateur et prime sur l'accord du bandeau. Rien n'est lié à une personne. */
  const IGNORE = 'mx-ignore';
  try {
    const q = new URLSearchParams(location.search);
    if (q.has(IGNORE)) {
      if (q.get(IGNORE) === 'off') ls.del(IGNORE); else ls.set(IGNORE, '1');
      q.delete(IGNORE);
      const rest = q.toString();
      history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
    }
  } catch {}
  const ignored = () => ls.get(IGNORE) === '1';

  let umamiLoaded = false;
  const loadUmami = () => {
    if (umamiLoaded) return;
    umamiLoaded = true;
    if (ignored()) { ls.set('umami.disabled', '1'); return; }
    ls.del('umami.disabled');
    const s = document.createElement('script');
    s.defer = true;
    s.src = UMAMI.src;
    s.dataset.websiteId = UMAMI.id;
    // Les pages de test (sandbox, localhost) ne comptent pas dans les statistiques.
    s.dataset.domains = UMAMI.domains;
    document.head.appendChild(s);
  };

  const apply = (granted) => {
    if (granted) {
      loadUmami();
      const current = ss.get(PATH);
      if (current) ls.set(PATH, current);
    } else {
      // Retrait ou refus : on arrête les mesures et on efface ce qui avait été gardé.
      ls.set('umami.disabled', '1');
      ls.del(PATH);
    }
  };

  const record = (granted) => {
    ls.set(CONSENT, JSON.stringify({ v: 1, analytics: granted, ts: Date.now() }));
    apply(granted);
  };

  /* Événements de mesure (Umami). Sans accord, window.umami n'existe pas : l'appel ne fait rien.
     Aucune donnée personnelle n'est jamais envoyée : seulement le nom de l'action et la page. */
  const track = (name, data) => { try { window.umami?.track(name, data); } catch {} };
  const pageId = () => document.querySelector('main[data-page]')?.dataset.page || location.pathname;

  window.mx = { consent: { state }, path, track };

  // Clics sur les appels à l'action principaux : de quelle page part-on vers la réservation, l'e-book, l'espace client ?
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const h = (a.getAttribute('href') || '').split('?')[0].split('#')[0];
    const data = { page: pageId() };
    if (/^mailto:/i.test(h)) track('clic-email', data);
    else if (/^tel:/i.test(h)) track('clic-telephone', data);
    else if (/partners\.merveilleux\.design/.test(h)) track('clic-espace-client', data);
    else if (/\/(rdv-celestin|rdv-jessy|book-celestin|book-jessy)\/?$/.test(h)) track('clic-rdv', { ...data, avec: /jessy/.test(h) ? 'jessy' : 'celestin' });
    else if (/\/contact\/?$/.test(h)) track('clic-reserver', data);
    else if (/(e-book-gestion-couleurs-saas|saas-color-ebook)\/?$/.test(h)) track('clic-ebook', data);
  });

  const TEXT = {
    fr: {
      title: 'Votre vie privée',
      body: 'Avec votre accord, nous mesurons l’audience du site avec un outil hébergé chez nous, sans transmission à un tiers, et nous retenons la rubrique qui vous intéresse (créer ou améliorer) pour ouvrir le bon onglet à votre prochaine visite. Rien n’est activé avant votre choix.',
      more: 'En savoir plus',
      deny: 'Refuser',
      accept: 'Accepter',
      label: 'Cookies et mesure d’audience',
    },
    en: {
      title: 'Your privacy',
      body: 'With your consent, we measure site audience with a tool hosted by us, with no third party involved, and remember the section you care about (build or improve) to open the right tab on your next visit. Nothing is enabled before you choose.',
      more: 'Learn more',
      deny: 'Decline',
      accept: 'Accept',
      label: 'Cookies and audience measurement',
    },
  };

  let banner;
  const close = () => {
    if (banner) banner.hidden = true;
    document.body.classList.remove('mx-consent-open');
  };

  const open = () => {
    // Le blog garde lang="fr" sur ses pages anglaises : l'adresse (/en/…) fait foi.
    const en = /^\/en(-[a-z]+)?(\/|$)/i.test(location.pathname) || (document.documentElement.lang || '').toLowerCase().startsWith('en');
    const t = TEXT[en ? 'en' : 'fr'];
    if (!banner) {
      const privacy = document.querySelector('a[href*="confidentialite"], a[href*="privacy"]');
      banner = document.createElement('div');
      banner.className = 'cookie-banner';
      banner.setAttribute('role', 'dialog');
      banner.setAttribute('aria-labelledby', 'cookie-title');
      banner.setAttribute('aria-label', t.label);
      banner.innerHTML =
        '<p class="cookie-title" id="cookie-title"></p>' +
        '<p class="cookie-text"></p>' +
        '<div class="cookie-actions">' +
        '<button type="button" class="cookie-btn" data-choice="deny"></button>' +
        '<button type="button" class="cookie-btn cookie-btn--accept" data-choice="accept"></button>' +
        '</div>';
      banner.querySelector('.cookie-title').textContent = t.title;
      const text = banner.querySelector('.cookie-text');
      text.textContent = t.body + ' ';
      if (privacy) {
        const a = document.createElement('a');
        a.href = privacy.getAttribute('href');
        a.textContent = t.more;
        text.appendChild(a);
      }
      banner.querySelector('[data-choice="deny"]').textContent = t.deny;
      banner.querySelector('[data-choice="accept"]').textContent = t.accept;
      banner.addEventListener('click', (e) => {
        const b = e.target.closest('[data-choice]');
        if (!b) return;
        record(b.dataset.choice === 'accept');
        close();
      });
      banner.addEventListener('keydown', (e) => { if (e.key === 'Escape' && state()) close(); });
      document.body.appendChild(banner);
    }
    banner.hidden = false;
    document.body.classList.add('mx-consent-open');
  };

  const start = () => {
    if (!state()) open();
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-mx-cookies]')) { e.preventDefault(); open(); banner.querySelector('.cookie-btn--accept').focus(); }
    });
  };
  // On attend la fin du chargement et de l'hydratation de la page : ajouter un élément au <body> avant ferait
  // échouer React. Le consentement déjà donné est appliqué sans attendre (aucun élément à insérer).
  const prior = state();
  if (prior) apply(prior === 'granted');
  const later = () => setTimeout(start, 400);
  if (document.readyState === 'complete') later();
  else addEventListener('load', later);
})();
