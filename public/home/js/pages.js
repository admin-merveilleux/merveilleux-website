/* Pages de contenu : onglets de la page Tarifs, étapes du formulaire Contact. */
(() => {
  /*
   * Rubrique qui intéresse le visiteur (« creer » ou « ameliorer »), pour ouvrir le bon onglet
   * sur l'accueil et les tarifs. Gardée dans le navigateur le temps de la visite seulement
   * (sessionStorage), jamais envoyée au serveur ni aux statistiques : pas de consentement à demander.
   */
  const PATH = 'mx-path';
  const savePath = (v) => { try { sessionStorage.setItem(PATH, v); } catch {} };
  const savedPath = () => { try { return sessionStorage.getItem(PATH); } catch { return null; } };
  const page = document.querySelector('main[data-page]')?.dataset.page || '';
  if (page.startsWith('creer-un-logiciel')) savePath('creer');
  if (page.startsWith('ameliorer-un-produit')) savePath('ameliorer');

  // Tarifs : Créer un logiciel / Améliorer un produit
  const tabs = document.querySelectorAll('.price-switch [data-tab]');
  if (tabs.length) {
    const panels = document.querySelectorAll('[data-panel]');
    const show = (name, updateHash) => {
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === name)));
      panels.forEach((p) => { p.hidden = p.dataset.panel !== name; });
      if (updateHash) history.replaceState(null, '', '#' + name);
    };
    tabs.forEach((t) => t.addEventListener('click', () => { show(t.dataset.tab, true); savePath(t.dataset.tab); }));
    // Le lien (#ameliorer) passe en premier, puis la rubrique visitée, sinon « Créer ».
    const fromHash = () => (location.hash === '#ameliorer' ? 'ameliorer' : location.hash === '#creer' ? 'creer' : savedPath() === 'ameliorer' ? 'ameliorer' : 'creer');
    show(fromHash(), false);
    addEventListener('hashchange', () => { if (['#creer', '#ameliorer'].includes(location.hash)) show(fromHash(), false); });
  }

  // Tarifs : sélecteur de budget (onglets + panneaux)
  document.querySelectorAll('[data-pricer]').forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const select = (i, focus) => {
      tabs.forEach((t, n) => {
        const on = n === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', (e) => {
        const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); select((i + k + tabs.length) % tabs.length, true); }
      });
    });
  });

  // Contact : demande -> créneau lu dans Google Agenda -> réservation
  const form = document.getElementById('step1');
  const step2 = document.getElementById('step2');
  if (form && step2) {
    const step3 = document.getElementById('step3');
    const steps = document.querySelector('.contact-steps');
    const ind1 = document.getElementById('ind1');
    const ind2 = document.getElementById('ind2');
    const q = (sel) => step2.querySelector(sel);
    // Tous les textes viennent de la copy (gabarit contact.html), pour le multilingue.
    const T = step2.dataset;
    const fill = (tpl, vars) => String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : ''));
    const locale = T.locale || document.documentElement.lang || 'fr';
    const grid = q('[data-cal-grid]');
    const title = q('[data-cal-title]');
    const prev = q('[data-cal-prev]');
    const next = q('[data-cal-next]');
    const slotsEl = q('[data-slots]');
    const dayLabel = q('[data-day-label]');
    const errEl = q('[data-booking-error]');
    const confirmBtn = q('[data-booking-confirm]');
    const pad = (n) => String(n).padStart(2, '0');
    const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
    const dateOf = (iso) => new Date(iso + 'T12:00:00Z');
    const fmtDay = (iso) => cap(new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(dateOf(iso)));
    const fmtMonth = (key) => cap(new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dateOf(key + '-15')));
    const fmtTime = (t) => fill(T.time, { h: t.slice(0, 2), m: t.slice(3, 5) });
    const MAIL = 'hello@merveilleux.design';

    let days = null;
    let month = null;
    let minMonth = null;
    let maxMonth = null;
    let picked = null;
    let time = null;
    let busy = false;

    const showError = (message) => {
      errEl.textContent = '';
      if (!message) { errEl.hidden = true; return; }
      errEl.append(message + ' ');
      const a = document.createElement('a');
      a.href = 'mailto:' + MAIL;
      a.textContent = MAIL;
      errEl.append(a);
      errEl.hidden = false;
    };

    const updateConfirm = () => {
      confirmBtn.disabled = busy || !picked || !time;
      confirmBtn.textContent = picked && time ? fill(T.confirmPick, { day: fmtDay(picked), time: fmtTime(time) }) : T.confirmLabel;
    };

    function renderSlots() {
      slotsEl.textContent = '';
      if (!picked) { dayLabel.textContent = ''; return; }
      dayLabel.textContent = fmtDay(picked);
      (days[picked] || []).forEach((t) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'slot' + (t === time ? ' is-selected' : '');
        b.textContent = fmtTime(t);
        b.setAttribute('aria-pressed', t === time ? 'true' : 'false');
        b.addEventListener('click', () => { time = t; showError(''); renderSlots(); updateConfirm(); });
        slotsEl.append(b);
      });
    }

    function renderCal() {
      const [y, m] = month.split('-').map(Number);
      title.textContent = fmtMonth(month);
      const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
      const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
      grid.textContent = '';
      for (let i = 0; i < offset; i++) grid.append(document.createElement('span'));
      for (let d = 1; d <= count; d++) {
        const iso = month + '-' + pad(d);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'cal-day';
        b.textContent = d;
        if (days[iso]) {
          b.setAttribute('aria-label', fmtDay(iso));
          b.setAttribute('aria-pressed', iso === picked ? 'true' : 'false');
          if (iso === picked) b.classList.add('is-selected');
          b.addEventListener('click', () => { picked = iso; time = null; showError(''); renderCal(); renderSlots(); updateConfirm(); });
        } else {
          b.disabled = true;
        }
        grid.append(b);
      }
      prev.disabled = month <= minMonth;
      next.disabled = month >= maxMonth;
    }

    const shiftMonth = (n) => {
      const [y, m] = month.split('-').map(Number);
      const d = new Date(Date.UTC(y, m - 1 + n, 1));
      month = d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1);
      renderCal();
    };
    prev.addEventListener('click', () => shiftMonth(-1));
    next.addEventListener('click', () => shiftMonth(1));

    async function loadSlots() {
      picked = null; time = null;
      grid.textContent = ''; slotsEl.textContent = '';
      dayLabel.textContent = T.loading;
      title.textContent = '';
      prev.disabled = true; next.disabled = true;
      updateConfirm();
      try {
        const res = await fetch('/api/booking/slots', { cache: 'no-store' });
        if (!res.ok) throw new Error('slots');
        const payload = await res.json();
        days = payload.days;
        const lead = q('[data-slot-title]');
        if (lead && payload.slotMinutes) lead.textContent = fill(T.titleN, { n: payload.slotMinutes });
        const keys = Object.keys(days).sort();
        if (!keys.length) {
          dayLabel.textContent = '';
          showError(T.empty);
          return;
        }
        minMonth = keys[0].slice(0, 7);
        maxMonth = keys[keys.length - 1].slice(0, 7);
        picked = keys[0];
        month = minMonth;
        showError('');
        renderCal(); renderSlots(); updateConfirm();
      } catch (e) {
        dayLabel.textContent = '';
        showError(T.errorLoad);
      }
    }

    const toStep = (n) => {
      form.style.display = n === 1 ? '' : 'none';
      step2.style.display = n === 2 ? 'block' : 'none';
      ind1.classList.toggle('is-active', n === 1);
      ind2.classList.toggle('is-active', n === 2);
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      toStep(2);
      loadSlots();
    });
    q('[data-booking-back]').addEventListener('click', () => toStep(1));

    confirmBtn.addEventListener('click', async () => {
      if (!picked || !time || busy) return;
      busy = true; updateConfirm(); showError('');
      confirmBtn.textContent = T.confirming;
      const data = Object.fromEntries(new FormData(form).entries());
      // Réponses à choix : le libellé affiché (dans la langue du visiteur), pas une valeur codée en dur.
      ['situation', 'budget'].forEach((name) => {
        const on = form.querySelector('input[name="' + name + '"]:checked');
        data[name] = on ? on.closest('label').textContent.trim() : '';
      });
      try {
        const res = await fetch('/api/booking/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, date: picked, time }),
        });
        if (res.ok) {
          step3.querySelector('[data-confirm-when]').textContent = fill(T.when, { day: fmtDay(picked), time: fmtTime(time) });
          step3.querySelector('[data-confirm-email]').textContent = data.email || '';
          step2.style.display = 'none';
          step3.style.display = 'block';
          steps.style.display = 'none';
          return;
        }
        if (res.status === 409) {
          showError(T.taken);
          busy = false;
          await loadSlots();
          showError(T.taken);
          return;
        }
        showError(res.status === 429 ? T.rate : T.errorBook);
      } catch (e) {
        showError(T.errorBook);
      }
      busy = false; updateConfirm();
    });

    // Sujet pré-rempli depuis le lien (?sujet=creer|ameliorer)
    const sujet = new URLSearchParams(location.search).get('sujet');
    const map = { creer: 0, ameliorer: 2 };
    const radios = form.querySelectorAll('.choice-list input[type="radio"]');
    if (sujet in map && radios[map[sujet]]) radios[map[sujet]].checked = true;
  }
})();
