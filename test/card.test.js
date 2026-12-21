const { test } = require('node:test');
const assert = require('node:assert');
const { renderCard } = require('../lib/render/card');

const immo = {
  id: 3, category: 'immobilier', url: '/immobilier/studio', slug: 'studio', titre: 'Studio <Riviera>',
  type: 'Résidence', mode: 'court-sejour', quartier: 'Angré', chambres: 1, prix: 30000, unite: '1 JOUR',
  statut: 'available', photos: ['/images/annonces/a.jpg']
};

test('renderCard : lien, titre échappé, prix + unité, attributs de filtre', () => {
  const html = renderCard(immo, new Map());
  assert.match(html, /<a class="rz-card" href="\/immobilier\/studio"/);
  assert.ok(html.includes('Studio &lt;Riviera&gt;'));
  assert.ok(html.includes('30 000 FCFA'));
  assert.ok(html.includes('/ jour'), 'unité « 1 JOUR » normalisée en « / jour »');
  assert.ok(html.includes('data-quartier="angre cocody"'));
  assert.ok(html.includes('data-prix="30000"'));
  assert.ok(html.includes('data-chambres="1"'));
  assert.ok(html.includes('data-mode="court-sejour"'));
});

test('renderCard utilise la vignette quand elle existe', () => {
  const html = renderCard(immo, new Map([['/images/annonces/a.jpg', '/images/thumbs/a.webp']]));
  assert.ok(html.includes('src="/images/thumbs/a.webp"'));
  assert.ok(html.includes('loading="lazy"'));
  assert.match(html, /width="\d+" height="\d+"/);
});

test('renderCard sans photo affiche « Photo à venir »', () => {
  const html = renderCard({ ...immo, photos: [] }, new Map());
  assert.ok(html.includes('rz-card-noimg'));
  assert.ok(html.includes('Photo à venir'));
  assert.ok(!html.includes('<img'));
});

test('renderCard sans prix affiche « Prix sur demande » et data-prix vide', () => {
  const html = renderCard({ ...immo, prix: null }, new Map());
  assert.ok(html.includes('Prix sur demande'));
  assert.ok(html.includes('data-prix=""'));
});

test('renderCard vendu → badge', () => {
  assert.ok(renderCard({ ...immo, statut: 'sold' }, new Map()).includes('rz-badge-sold'));
  const car = { id: 1, category: 'vente', url: '/vehicules-vente/x', brand: 'Toyota', model: 'Prado', year: 2020,
    price: 25000000, km: 40000, type: 'SUV', fuel: 'Diesel', transmission: 'Automatique', status: 'sold', photos: [] };
  const h = renderCard(car, new Map());
  assert.ok(h.includes('rz-badge-sold') && h.includes('Vendu'));
  assert.ok(h.includes('Toyota Prado 2020'));
  assert.ok(h.includes('data-type="suv"') && h.includes('data-fuel="diesel"') && h.includes('data-transmission="automatique"'));
});
