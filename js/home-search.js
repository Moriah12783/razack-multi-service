// Accueil : bascule entre les onglets de recherche sans rechargement.
// Chaque onglet est un vrai <form method="get"> : sans JavaScript, le
// premier onglet reste utilisable et les autres pages s'atteignent par le menu.
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.rz-tabs [role="tab"]'));
  if (!tabs.length) return;

  var pans = Array.prototype.slice.call(document.querySelectorAll('.rz-pan'));
  var texts = Array.prototype.slice.call(document.querySelectorAll('.rz-finder-text'));
  var shown = function () { return tabs.filter(function (t) { return !t.hidden; }); };

  var select = function (tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
  };

  // Une grande photo = un métier : elle s'élargit et la recherche s'adapte.
  pans.forEach(function (pan) {
    pan.addEventListener('click', function () {
      var u = pan.getAttribute('data-univers');
      pans.forEach(function (p) { p.setAttribute('aria-pressed', p === pan ? 'true' : 'false'); });
      texts.forEach(function (t) { t.hidden = t.getAttribute('data-univers') !== u; });
      tabs.forEach(function (t) { t.hidden = t.getAttribute('data-univers') !== u; });
      if (shown().length) select(shown()[0], false);
    });
  });

  // Adresse propre : on n'envoie pas les critères laissés sur « Tous ».
  Array.prototype.forEach.call(document.querySelectorAll('.rz-search-form'), function (form) {
    form.addEventListener('submit', function () {
      Array.prototype.forEach.call(form.elements, function (el) {
        if (el.name && !el.value) el.disabled = true;
      });
    });
  });
  window.addEventListener('pageshow', function () {
    Array.prototype.forEach.call(document.querySelectorAll('.rz-search-form [disabled]'), function (el) {
      el.disabled = false;
    });
  });

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () { select(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var next = null, list = shown(), i = list.indexOf(tab);
      if (e.key === 'ArrowRight') next = list[(i + 1) % list.length];
      else if (e.key === 'ArrowLeft') next = list[(i - 1 + list.length) % list.length];
      else if (e.key === 'Home') next = list[0];
      else if (e.key === 'End') next = list[list.length - 1];
      if (next) { e.preventDefault(); select(next, true); }
    });
  });
})();
