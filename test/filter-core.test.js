// js/filter-core.js est un script navigateur (globals), chargé ici avec vm
// comme js/slug.js dans test/slug-browser.test.js.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function load() {
  const ctx = { URLSearchParams };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'filter-core.js'), 'utf8'), ctx);
  return ctx;
}
const plain = o => JSON.parse(JSON.stringify(o));

test('parseCriteria ignore les valeurs vides ou invalides', () => {
  const { parseCriteria } = load();
  assert.deepStrictEqual(plain(parseCriteria('?max=abc&quartier=&chambres=-2&zzz=1')), {});
});

test('parseCriteria normalise les valeurs', () => {
  const { parseCriteria } = load();
  assert.deepStrictEqual(plain(parseCriteria('?max=50000&quartier=Cocody&chambres=2&type=SUV')),
    { max: 50000, quartier: 'cocody', chambres: 2, type: 'suv' });
});

test('cardMatches : prix sur demande jamais masqué par le budget', () => {
  const { cardMatches } = load();
  assert.strictEqual(cardMatches({ prix: '' }, { max: 1000 }), true);
});

test('cardMatches : budget max', () => {
  const { cardMatches } = load();
  assert.strictEqual(cardMatches({ prix: '60000' }, { max: 50000 }), false);
  assert.strictEqual(cardMatches({ prix: '50000' }, { max: 50000 }), true);
});

test('cardMatches : chambres = « N et plus »', () => {
  const { cardMatches } = load();
  assert.strictEqual(cardMatches({ chambres: '3' }, { chambres: 2 }), true);
  assert.strictEqual(cardMatches({ chambres: '1' }, { chambres: 2 }), false);
  assert.strictEqual(cardMatches({}, { chambres: 2 }), false);
});

test('cardMatches : égalité stricte sur quartier / type / formule', () => {
  const { cardMatches } = load();
  assert.strictEqual(cardMatches({ quartier: 'cocody' }, { quartier: 'cocody' }), true);
  assert.strictEqual(cardMatches({ quartier: 'angre' }, { quartier: 'cocody' }), false);
  assert.strictEqual(cardMatches({ formule: 'chauffeur' }, { formule: 'chauffeur' }), true);
  assert.strictEqual(cardMatches({ quartier: 'angre' }, {}), true);
});

test('keepKnownCriteria : une valeur absente des options du formulaire est ignorée', () => {
  const { keepKnownCriteria } = load();
  const allowed = { quartier: ['cocody', 'angre'], max: ['50000'] };
  assert.deepStrictEqual(plain(keepKnownCriteria({ quartier: 'inconnu', max: 12345 }, allowed)), {});
  assert.deepStrictEqual(plain(keepKnownCriteria({ quartier: 'cocody', max: 50000 }, allowed)), { quartier: 'cocody', max: 50000 });
});

test('cardMatches : une carte porte plusieurs lieux (quartier + commune)', () => {
  const { cardMatches } = load();
  assert.strictEqual(cardMatches({ quartier: 'angre cocody' }, { quartier: 'cocody' }), true);
  assert.strictEqual(cardMatches({ quartier: 'angre cocody' }, { quartier: 'angre' }), true);
  assert.strictEqual(cardMatches({ quartier: 'angre cocody' }, { quartier: 'yopougon' }), false);
  assert.strictEqual(cardMatches({ marque: 'toyota' }, { marque: 'toyota' }), true);
  assert.strictEqual(cardMatches({ marque: 'toyota' }, { marque: 'kia' }), false);
});
