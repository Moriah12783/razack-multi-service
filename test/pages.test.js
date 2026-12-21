const { test } = require('node:test');
const assert = require('node:assert');
const { PAGES, pageForItem } = require('../lib/pages');

test('les 3 pages immobilières découpent par mode', () => {
  const b = m => ({ category: 'immobilier', mode: m });
  assert.strictEqual(pageForItem(b('court-sejour')), 'residences-meublees');
  assert.strictEqual(pageForItem(b('location')), 'location-maisons');
  assert.strictEqual(pageForItem(b('vente')), 'vente-immobiliere');
  assert.strictEqual(pageForItem({ category: 'vente' }), 'vehicules-vente');
  assert.strictEqual(pageForItem({ category: 'location' }), 'vehicules-location');
  assert.strictEqual(pageForItem({ category: 'ameublement' }), 'ameublement');
  assert.strictEqual(PAGES['residences-meublees'].url, '/residences-meublees');
  assert.deepStrictEqual(PAGES['residences-meublees'].filters, ['quartier', 'chambres', 'max']);
});

test('un bien immobilier sans mode reconnu tombe en location-maisons', () => {
  assert.strictEqual(pageForItem({ category: 'immobilier', mode: '' }), 'location-maisons');
});

test('chaque page filtre bien ses annonces', () => {
  assert.ok(PAGES['vente-immobiliere'].filter({ category: 'immobilier', mode: 'vente' }));
  assert.ok(!PAGES['vente-immobiliere'].filter({ category: 'immobilier', mode: 'location' }));
  assert.ok(!PAGES['vehicules-vente'].filter({ category: 'immobilier', mode: 'vente' }));
  for (const [k, p] of Object.entries(PAGES)) {
    assert.strictEqual(p.key, k);
    assert.ok(p.h1 && p.title && p.description && p.label, k);
  }
});
