/* Pages de contenu : onglets de la page Tarifs, étapes du formulaire Contact. */
(() => {
  // Tarifs : Créer un logiciel / Améliorer un produit
  const tabs = document.querySelectorAll('.price-switch [data-tab]');
  if (tabs.length) {
    const panels = document.querySelectorAll('[data-panel]');
    const show = (name, updateHash) => {
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === name)));
      panels.forEach((p) => { p.hidden = p.dataset.panel !== name; });
      if (updateHash) history.replaceState(null, '', '#' + name);
    };
    tabs.forEach((t) => t.addEventListener('click', () => show(t.dataset.tab, true)));
    const fromHash = () => (location.hash === '#ameliorer' ? 'ameliorer' : 'creer');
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

  // Contact : choix du créneau -> confirmation
  const step2 = document.getElementById('step2');
  if (step2) {
    step2.querySelectorAll('.slot').forEach((b) => b.addEventListener('click', () => {
      step2.style.display = 'none';
      document.getElementById('step3').style.display = 'block';
      document.querySelector('.contact-steps').style.display = 'none';
    }));
    // Sujet pré-rempli depuis le lien (?sujet=creer|ameliorer)
    const sujet = new URLSearchParams(location.search).get('sujet');
    const map = { creer: 0, ameliorer: 2 };
    const radios = document.querySelectorAll('#step1 .choice-list input[type="radio"]');
    if (sujet in map && radios[map[sujet]]) radios[map[sujet]].checked = true;
  }
})();
