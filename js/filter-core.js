// Logique de filtrage du catalogue (navigateur). Testée par test/filter-core.test.js.
// Les cartes portent des data-* déjà normalisés au build (slug) ; les
// critères viennent de l'URL (?quartier=…&max=…) et sont normalisés ici.
var FILTER_KEYS = ['quartier', 'type', 'fuel', 'transmission', 'room', 'formule'];
var NUMBER_KEYS = ['max', 'chambres'];

function filterSlug(s) {
  return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function parseCriteria(search) {
  var params = new URLSearchParams(search || '');
  var out = {};
  FILTER_KEYS.forEach(function (k) {
    var v = filterSlug(params.get(k));
    if (v) out[k] = v;
  });
  NUMBER_KEYS.forEach(function (k) {
    var n = Number(params.get(k));
    if (params.get(k) && isFinite(n) && n > 0) out[k] = n;
  });
  return out;
}

function cardMatches(data, criteria) {
  for (var i = 0; i < FILTER_KEYS.length; i++) {
    var k = FILTER_KEYS[i];
    if (criteria[k] && data[k] !== criteria[k]) return false;
  }
  if (criteria.max && data.prix !== '' && data.prix != null && Number(data.prix) > criteria.max) return false;
  if (criteria.chambres && !(Number(data.chambres) >= criteria.chambres)) return false;
  return true;
}
