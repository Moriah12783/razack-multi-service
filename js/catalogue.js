// Catalogue : filtres sans rechargement (masque/affiche les cartes déjà présentes
// dans la page) + accordéons FAQ. Dépend de js/filter-core.js.
(function () {
  var form = document.getElementById('rz-filters');
  var grid = document.getElementById('rz-grid');
  if (form && grid && typeof parseCriteria === 'function') {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.rz-card'));
    var counter = document.getElementById('rz-result-count');
    var noMatch = document.getElementById('rz-nomatch');

    var allowed = {};
    Array.prototype.forEach.call(form.querySelectorAll('select[name]'), function (sel) {
      allowed[sel.name] = Array.prototype.map.call(sel.options, function (o) { return o.value; })
        .filter(function (v) { return v !== ''; });
    });

    var apply = function (search) {
      var criteria = keepKnownCriteria(parseCriteria(search), allowed);
      var shown = 0;
      cards.forEach(function (card) {
        var ok = cardMatches(card.dataset, criteria);
        card.hidden = !ok;
        if (ok) shown++;
      });
      // Le total est déjà en tête de page : le compteur ne sert qu'une fois un filtre choisi.
      if (counter) {
        counter.textContent = shown + (shown > 1 ? ' annonces correspondent' : ' annonce correspond') + ' à votre recherche';
        counter.parentNode.hidden = !shown || !Object.keys(criteria).some(function (k) { return criteria[k] != null && criteria[k] !== ''; });
      }
      if (noMatch) noMatch.hidden = shown !== 0;
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name) return;
        var v = criteria[el.name];
        el.value = v == null ? '' : String(v);
        if (el.value !== (v == null ? '' : String(v))) el.value = '';
      });
    };

    var searchFromForm = function () {
      var params = new URLSearchParams();
      Array.prototype.forEach.call(form.elements, function (el) {
        if (el.name && el.value) params.set(el.name, el.value);
      });
      var s = params.toString();
      return s ? '?' + s : '';
    };

    var update = function () {
      var s = searchFromForm();
      history.replaceState(null, '', window.location.pathname + s);
      apply(s);
    };

    form.addEventListener('change', update);
    form.addEventListener('submit', function (e) { e.preventDefault(); update(); });
    apply(window.location.search);
  }

  // Accordéons FAQ repris des anciennes pages (.faq-question + .faq-answer)
  Array.prototype.forEach.call(document.querySelectorAll('.faq-question'), function (btn) {
    btn.addEventListener('click', function () {
      var isOpen = btn.classList.contains('open');
      Array.prototype.forEach.call(document.querySelectorAll('.faq-question'), function (b) {
        b.classList.remove('open');
        if (b.nextElementSibling) b.nextElementSibling.style.maxHeight = null;
      });
      if (!isOpen && btn.nextElementSibling) {
        btn.classList.add('open');
        btn.nextElementSibling.style.maxHeight = btn.nextElementSibling.scrollHeight + 'px';
      }
    });
  });
})();
