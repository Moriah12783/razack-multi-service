const { test } = require('node:test');
const assert = require('node:assert');
const { ZONES, MARQUES, TYPES_AUTO, tagsFor } = require('../lib/lists');

test('ZONES couvre les 13 communes d\'Abidjan et le Grand Abidjan', () => {
  const v = ZONES.map(z => z.value);
  for (const c of ['abobo', 'adjame', 'anyama', 'attecoube', 'bingerville', 'cocody', 'koumassi', 'marcory',
    'plateau', 'port-bouet', 'songon', 'treichville', 'yopougon', 'grand-bassam', 'bonoua', 'dabou']) {
    assert.ok(v.includes(c), c);
  }
});

test('un quartier est rattaché à sa commune', () => {
  assert.deepStrictEqual(tagsFor('ANGRE CAFEIER 5', ZONES).sort(), ['angre', 'cocody']);
  assert.deepStrictEqual(tagsFor('RIVIERA PALMERAIE', ZONES).sort(), ['cocody', 'palmeraie', 'riviera']);
  assert.deepStrictEqual(tagsFor('BASSAM', ZONES), ['grand-bassam']);
  assert.deepStrictEqual(tagsFor('Deux-Plateaux', ZONES).sort(), ['cocody', 'deux-plateaux']);
  assert.deepStrictEqual(tagsFor('', ZONES), []);
});

test('« Plateau » ne capture pas « Deux-Plateaux »', () => {
  assert.ok(!tagsFor('Deux-Plateaux', ZONES).includes('plateau'));
});

test('marques : variantes de saisie reconnues', () => {
  assert.deepStrictEqual(tagsFor('SUZIKI', MARQUES), ['suzuki']);
  assert.deepStrictEqual(tagsFor('LAND CRUISER 70', MARQUES), ['toyota']);
  assert.deepStrictEqual(tagsFor('NAVIGATOR LINCOLN', MARQUES), ['lincoln']);
  assert.deepStrictEqual(tagsFor('MERCEDES-BENZ', MARQUES), ['mercedes-benz']);
  assert.deepStrictEqual(tagsFor('RANGE ROVER', MARQUES), ['land-rover']);
  assert.ok(MARQUES.length >= 40);
});

test('chaque annonce actuelle a au moins une marque / un lieu / un type reconnu', () => {
  const orphan = [];
  for (const f of ['vehicules-vente', 'vehicules-location']) {
    for (const v of require('../data/' + f + '.json')) {
      if (!tagsFor(`${v.brand} ${v.model}`, MARQUES).length) orphan.push('marque: ' + v.brand);
      if (v.type && !tagsFor(v.type, TYPES_AUTO).length) orphan.push('type: ' + v.type);
    }
  }
  for (const b of require('../data/immobilier.json')) {
    if (b.quartier && !tagsFor(b.quartier, ZONES).length) orphan.push('lieu: ' + b.quartier);
  }
  assert.deepStrictEqual(orphan, []);
});
