const { test } = require('node:test');
const assert = require('node:assert');
const { pickLatest } = require('../lib/latest');

function make(category) {
  // ids 1..5 : id 5 vendu, id 4 sans photo, les autres disponibles avec photo
  return [1, 2, 3, 4, 5].map(id => ({
    id, category,
    status: id === 5 ? 'sold' : 'available',
    photos: id === 4 ? [] : ['/images/annonces/' + category + id + '.jpg']
  }));
}

test("pickLatest : quotas 2 vente / 1 location / 2 immo / 1 meuble, id décroissant, dispo avec photo d'abord", () => {
  const fixture = { vente: make('vente'), location: make('location'), immobilier: make('immobilier'), ameublement: make('ameublement') };
  const out = pickLatest(fixture);
  assert.deepStrictEqual(out.map(i => i.category), ['vente', 'vente', 'location', 'immobilier', 'immobilier', 'ameublement']);
  assert.ok(out.every(i => (i.status || i.statut) !== 'sold'));
  assert.strictEqual(out[0].id, 3); // 5 vendu, 4 sans photo → 3 est le plus grand id dispo avec photo
  assert.strictEqual(out[1].id, 2);
});

test('pickLatest : sans annonce avec photo, prend une disponible sans photo', () => {
  const out = pickLatest({ vente: [{ id: 1, category: 'vente', statut: 'available', photos: [] }], location: [], immobilier: [], ameublement: [] });
  assert.strictEqual(out.length, 1);
});

test('pickLatest : une catégorie trop courte ne bloque pas les autres', () => {
  assert.strictEqual(pickLatest({ vente: [], location: [], immobilier: [], ameublement: [] }).length, 0);
});
