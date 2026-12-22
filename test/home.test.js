const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { renderHome } = require('../lib/render/home');

const LABELS = ['Résidence meublée', 'Maison à louer', 'Achat maison', 'Voiture à vendre', 'Location auto', 'Meubles'];
const URLS = ['/residences-meublees', '/location-maisons', '/vente-immobiliere', '/vehicules-vente', '/vehicules-location', '/ameublement'];
const tabs = LABELS.map((label, i) => ({
  id: 't' + i, label, target: URLS[i], field: 'quartier', options: ['Cocody'], steps: [25000, 50000 + i]
}));
const latest = Array.from({ length: 6 }, (_, i) => ({
  id: i, slug: 'v' + i, url: '/vehicules-vente/v' + i, category: 'vente', brand: 'Toyota', model: 'Prado',
  year: 2020, price: 1000, status: 'available', photos: []
}));
const testimonials = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'temoignages.json'), 'utf8'));

test('accueil : 6 onglets dans l\'ordre, chacun envoie vers sa page', () => {
  const html = renderHome({ latest, testimonials, tabs }, new Map());
  const found = [...html.matchAll(/role="tab"[^>]*>([^<]+)</g)].map(m => m[1].trim());
  assert.deepStrictEqual(found, LABELS);
  for (const u of URLS) assert.ok(html.includes(`<form class="rz-search-form" method="get" action="${u}"`), u);
  assert.ok(html.includes('<option value="50005">'));
});

test('accueil : 6 dernières annonces', () => {
  const html = renderHome({ latest, testimonials, tabs }, new Map());
  assert.strictEqual((html.match(/class="rz-card"/g) || []).length, 6);
});

test('accueil : témoignages repris du fichier de données', () => {
  const html = renderHome({ latest, testimonials, tabs }, new Map());
  assert.ok(html.includes('id="temoignages"'));
  assert.ok(html.includes('Koné A.') && html.includes("N'Guessan P."));
});

test('accueil : liste de témoignages vide = section masquée, lien WhatsApp conservé', () => {
  const html = renderHome({ latest, testimonials: [], tabs }, new Map());
  assert.ok(!html.includes('id="temoignages"'));
  assert.ok(html.includes('t%C3%A9moignage'));
});

test('accueil : photo du directeur, canonical, contenu repris', () => {
  const html = renderHome({ latest, testimonials, tabs }, new Map());
  assert.ok(html.includes('/images/directeur.jpg'));
  assert.ok(html.includes('<link rel="canonical" href="https://www.razak-multiservices.com/">'));
  assert.ok(html.includes('Achetez, louez ou vendez votre véhicule'));
  assert.ok(html.includes('"@type"'));
});

test('accueil : un onglet peut proposer plusieurs critères (type + marque)', () => {
  const t2 = tabs.map(t => ({ ...t }));
  t2[3] = { ...t2[3], fields: [{ name: 'type', options: [{ value: 'suv', label: 'SUV' }] }, { name: 'marque', options: [{ value: 'toyota', label: 'Toyota' }] }] };
  const html = renderHome({ latest, testimonials, tabs: t2 }, new Map());
  assert.ok(html.includes('name="marque"') && html.includes('<option value="toyota">Toyota</option>'));
});

test('accueil : trois métiers, seuls les onglets du premier sont visibles', () => {
  const byUnivers = [tabs[3], tabs[4], tabs[0], tabs[1], tabs[2], tabs[5]].map((t, i) => ({ ...t, count: i + 1 }));
  const html = renderHome({ latest, testimonials, tabs: byUnivers }, new Map());
  assert.strictEqual((html.match(/class="rz-pan"/g) || []).length, 3);
  const hidden = [...html.matchAll(/role="tab"[^>]*?( hidden)?>/g)].map(m => Boolean(m[1]));
  assert.deepStrictEqual(hidden, [false, false, true, true, true, true]);
  assert.ok(html.includes('12 annonces'), 'immobilier = 3 + 4 + 5');
  assert.ok(!html.includes('★'), 'pas de note inventée');
});
