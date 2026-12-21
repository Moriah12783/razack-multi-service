// Accueil : bascule entre les onglets de recherche sans rechargement.
// Chaque onglet est un vrai <form method="get"> : sans JavaScript, le
// premier onglet reste utilisable et les autres pages s'atteignent par le menu.
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.rz-tabs [role="tab"]'));
  if (!tabs.length) return;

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

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { select(tab, false); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); select(next, true); }
    });
  });
})();
