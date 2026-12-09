/* Pages de contenu : onglets de la page Tarifs, étapes du formulaire Contact. */
(() => {
  /*
   * Rubrique qui intéresse le visiteur (« creer » ou « ameliorer »), pour ouvrir le bon onglet
   * sur l'accueil et les tarifs. Pendant la visite, elle reste dans le navigateur (sessionStorage) ;
   * d'une visite à l'autre, seulement si le visiteur a accepté (voir consent.js).
   */
  const savePath = (v) => window.mx?.path.save(v);
  const savedPath = () => window.mx?.path.get() ?? null;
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

  // Contact : demande -> créneau lu dans Google Agenda -> réservation.
  // Page /rdv (data-flow="slot-first") : créneau d'abord, puis coordonnées, pour un lien à partager.
  const form = document.getElementById('step1');
  const step2 = document.getElementById('step2');
  if (form && step2) {
    const step3 = document.getElementById('step3');
    const steps = document.querySelector('.contact-steps');
    const ind1 = document.getElementById('ind1');
    const ind2 = document.getElementById('ind2');
    const slotFirst = step2.dataset.flow === 'slot-first';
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
    // Bouton qui lance la réservation : celui du calendrier (Contact) ou celui des coordonnées (/rdv).
    const bookBtn = slotFirst ? form.querySelector('[type="submit"]') : confirmBtn;
    const recap = form.querySelector('[data-slot-recap]');
    const pad = (n) => String(n).padStart(2, '0');
    const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
    const dateOf = (iso) => new Date(iso + 'T12:00:00Z');
    const fmtDay = (iso) => cap(new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(dateOf(iso)));
    const fmtMonth = (key) => cap(new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dateOf(key + '-15')));
    const fmtTime = (t) => fill(T.time, { h: t.slice(0, 2), m: t.slice(3, 5) });
    const MAIL = 'hello@merveilleux.design';

    // Fuseau horaire : le serveur donne les créneaux à l'heure de Paris, on les affiche dans le fuseau du visiteur.
    // La réservation, elle, repart avec la date et l'heure de Paris d'origine.
    const zoneParts = (ms, tz) => {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
      return { date: p.year + '-' + p.month + '-' + p.day, time: p.hour + ':' + p.minute, asUtc: Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) };
    };
    // Heure locale d'un fuseau -> instant (ms).
    const zonedToMs = (date, time, tz) => {
      const [y, m, d] = date.split('-').map(Number);
      const [h, mi] = time.split(':').map(Number);
      const guess = Date.UTC(y, m - 1, d, h, mi);
      const first = guess - (zoneParts(guess, tz).asUtc - guess);
      return guess - (zoneParts(first, tz).asUtc - first);
    };
    const visitorZone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } };
    const zoneLabel = (tz) => {
      let off = '';
      try { off = new Intl.DateTimeFormat(locale, { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(new Date()).find((x) => x.type === 'timeZoneName').value; } catch (e) {}
      return tz.replace(/_/g, ' ') + (off ? ' (' + off + ')' : '');
    };
    // { 'AAAA-MM-JJ': ['HH:MM'] } à l'heure du serveur -> { jour local: [{ t, d, p }] } (t = heure locale, d/p = date et heure d'origine).
    const toVisitorDays = (days, serverTz, tz) => {
      const out = {};
      Object.keys(days).forEach((d) => days[d].forEach((p) => {
        const local = tz && tz !== serverTz ? zoneParts(zonedToMs(d, p, serverTz), tz) : { date: d, time: p };
        (out[local.date] = out[local.date] || []).push({ t: local.time, d, p });
      }));
      Object.keys(out).forEach((k) => out[k].sort((a, b) => (a.t < b.t ? -1 : 1)));
      return out;
    };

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
      (days[picked] || []).forEach((slot) => {
        const t = slot.t;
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
        const res = await fetch('/api/booking/slots' + (T.host ? '?host=' + encodeURIComponent(T.host) : ''), { cache: 'no-store' });
        if (!res.ok) throw new Error('slots');
        const payload = await res.json();
        const tz = visitorZone();
        days = toVisitorDays(payload.days, payload.timeZone || 'Europe/Paris', tz);
        const note = q('[data-tz-note]');
        if (note) note.textContent = fill(T.tz, { tz: zoneLabel(tz || payload.timeZone || 'Europe/Paris') });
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

    // 1 = coordonnées, 2 = créneau (sur /rdv : 2 puis 1).
    const toStep = (n) => {
      form.style.display = n === 1 ? '' : 'none';
      step2.style.display = n === 2 ? 'block' : 'none';
      if (ind1) ind1.classList.toggle('is-active', n === 1);
      if (ind2) ind2.classList.toggle('is-active', n === 2);
    };

    async function book() {
      if (!picked || !time || busy) return;
      const slot = (days[picked] || []).find((s) => s.t === time);
      if (!slot) return;
      busy = true; updateConfirm(); showError('');
      bookBtn.disabled = true;
      bookBtn.textContent = T.confirming;
      const data = Object.fromEntries(new FormData(form).entries());
      // Réponses à choix : le libellé affiché (dans la langue du visiteur), pas une valeur codée en dur.
      ['situation', 'budget'].forEach((name) => {
        const on = form.querySelector('input[name="' + name + '"]:checked');
        data[name] = on ? on.closest('label').textContent.trim() : '';
      });
      const failed = async (message, reload) => {
        busy = false;
        bookBtn.disabled = false;
        if (slotFirst) { toStep(2); }
        if (reload) await loadSlots();
        showError(message);
        updateConfirm();
        if (slotFirst) bookBtn.textContent = T.submitLabel;
      };
      try {
        const res = await fetch('/api/booking/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, host: T.host || '', date: slot.d, time: slot.p, lang: document.documentElement.lang }),
        });
        if (res.ok) {
          window.mx?.track('rdv-reserve', { page: page, avec: T.host || 'studio' });
          step3.querySelector('[data-confirm-when]').textContent = fill(T.when, { day: fmtDay(picked), time: fmtTime(time) });
          step3.querySelector('[data-confirm-email]').textContent = data.email || '';
          step2.style.display = 'none';
          form.style.display = 'none';
          step3.style.display = 'block';
          if (steps) steps.style.display = 'none';
          return;
        }
        if (res.status === 409) return failed(T.taken, true);
        return failed(res.status === 429 ? T.rate : T.errorBook, false);
      } catch (e) {
        return failed(T.errorBook, false);
      }
    }

    if (slotFirst) {
      // Créneau d'abord : le calendrier se charge tout de suite, « Continuer » ouvre les coordonnées.
      toStep(2);
      loadSlots();
      confirmBtn.addEventListener('click', () => {
        if (!picked || !time) return;
        if (recap) recap.textContent = fill(T.recap, { day: fmtDay(picked), time: fmtTime(time) });
        showError('');
        toStep(1);
      });
      form.querySelector('[data-details-back]').addEventListener('click', () => toStep(2));
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!form.checkValidity()) { form.reportValidity(); return; }
        book();
      });
    } else {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!form.checkValidity()) { form.reportValidity(); return; }
        toStep(2);
        loadSlots();
      });
      q('[data-booking-back]').addEventListener('click', () => toStep(1));
      confirmBtn.addEventListener('click', book);
    }

    // Sujet pré-rempli depuis le lien (?sujet=creer|ameliorer)
    const sujet = new URLSearchParams(location.search).get('sujet');
    const map = { creer: 0, ameliorer: 2 };
    const radios = form.querySelectorAll('.choice-list input[type="radio"]');
    if (sujet in map && radios[map[sujet]]) radios[map[sujet]].checked = true;
  }
  /* E-book : envoie le guide par e-mail, puis propose le téléchargement direct. */
  const ebook = document.getElementById('ebook-form');
  if (ebook) {
    const done = document.querySelector('[data-ebook-done]');
    const error = ebook.querySelector('[data-ebook-error]');
    const submit = ebook.querySelector('button[type="submit"]');
    ebook.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!ebook.checkValidity()) { ebook.reportValidity(); return; }
      error.hidden = true;
      submit.disabled = true;
      const f = new FormData(ebook);
      try {
        const res = await fetch('/api/ebook', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: f.get('name'), email: f.get('email'), company: f.get('company'),
            recontact: f.get('recontact') === 'on', website: f.get('website'),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || String(res.status));
        if (data.url) done.querySelector('[data-ebook-link]').href = data.url;
        window.mx?.track('ebook-telecharge', { page: page });
        ebook.hidden = true;
        done.hidden = false;
      } catch {
        error.hidden = false;
        submit.disabled = false;
      }
    });
  }
})();
