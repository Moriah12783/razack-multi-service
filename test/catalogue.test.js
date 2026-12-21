const { test } = require('node:test');
const assert = require('node:assert');
const { renderCatalogue, renderImmoHub } = require('../lib/render/catalogue');
const { renderDetail } = require('../lib/render/detail');

const bien = (id, mode, extra = {}) => ({
  id, slug: 'bien-' + id, url: '/immobilier/bien-' + id, category: 'immobilier', titre: 'Bien ' + id,
  type: 'Résidence', mode, quartier: id % 2 ? 'Cocody' : 'Angré', chambres: 2, prix: 30000 * id,
  unite: '1 JOUR', statut: 'available', photos: [], ...extra
});

test('renderCatalogue(residences-meublees) ne garde que le court séjour', () => {
  const items = [bien(1, 'court-sejour'), bien(2, 'location'), bien(3, 'court-sejour'), bien(4, 'vente')];
  const html = renderCatalogue('residences-meublees', items, new Map());
  const modes = [...html.matchAll(/class="rz-card"[^>]*data-mode="([^"]+)"/g)].map(m => m[1]);
  assert.deepStrictEqual(modes, ['court-sejour', 'court-sejour']);
  assert.ok(html.includes('<link rel="canonical" href="https://www.razak-multiservices.com/residences-meublees">'));
  assert.match(html, /<h1[^>]*>Résidences meublées à Abidjan<\/h1>/);
  assert.match(html, /<select name="quartier"[\s\S]*<option value="cocody">Cocody<\/option>/);
  assert.match(html, /<select name="max"[\s\S]*<option value="\d+">/);
  assert.ok(html.includes('/js/filter-core.js') && html.includes('/js/catalogue.js'));
});

test('renderCatalogue : disponibles avant vendus', () => {
  const items = [bien(1, 'vente', { statut: 'sold' }), bien(3, 'vente')];
  const html = renderCatalogue('vente-immobiliere', items, new Map());
  assert.ok(html.indexOf('/immobilier/bien-3') < html.indexOf('/immobilier/bien-1'));
});

test('renderCatalogue avec 0 annonce : message + WhatsApp, sans erreur', () => {
  const html = renderCatalogue('vente-immobiliere', [], new Map());
  assert.ok(html.includes('Aucune annonce pour le moment'));
  assert.ok(html.includes('wa.me/2250797388202'));
});

test('renderCatalogue(vehicules-vente) reprend le texte et la FAQ de l\'ancienne page', () => {
  const html = renderCatalogue('vehicules-vente', [], new Map());
  assert.ok(html.includes("Tout savoir sur l'achat de voiture à Abidjan"));
  assert.ok(html.includes('"@type":"FAQPage"'));
});

test('renderCatalogue(vehicules-location) garde le formulaire de devis et son script', () => {
  const car = { id: 1, slug: 'x', url: '/vehicules-location/x', category: 'location', brand: 'Toyota', model: 'Corolla',
    year: 2022, type: 'Berline', formule: 'chauffeur', priceDay: 40000, status: 'available', photos: [] };
  const html = renderCatalogue('vehicules-location', [car], new Map());
  assert.ok(html.includes('id="devisForm"'));
  assert.ok(html.includes('<option value="chauffeur">Avec chauffeur</option>'));
  assert.ok(html.includes("getElementById('devisForm')"));
  assert.match(html, /<select name="formule"/);
});

test('renderImmoHub : 3 tuiles avec compteurs + FAQ immobilière', () => {
  const byPage = {
    'residences-meublees': [bien(1, 'court-sejour'), bien(3, 'court-sejour')],
    'location-maisons': [bien(2, 'location')],
    'vente-immobiliere': []
  };
  const html = renderImmoHub(byPage, new Map());
  for (const u of ['/residences-meublees', '/location-maisons', '/vente-immobiliere']) {
    assert.ok(html.includes(`href="${u}"`), u);
  }
  assert.match(html, /2 annonces/);
  assert.match(html, /1 annonce\b/);
  assert.ok(html.includes('Immobilier à Abidjan — FAQ'));
  assert.ok(html.includes('<link rel="canonical" href="https://www.razak-multiservices.com/immobilier">'));
});

test("la fiche d'un bien à vendre pointe vers /vente-immobiliere", () => {
  const html = renderDetail(bien(5, 'vente'), 'immobilier', []);
  assert.match(html, /<a href="\/vente-immobiliere">Vente immobilière<\/a>/);
});

test('renderCatalogue : toutes les annonces indisponibles → message + WhatsApp, cartes gardées', () => {
  const items = [bien(1, 'court-sejour', { statut: 'sold' }), bien(3, 'court-sejour', { statut: 'sold' })];
  const html = renderCatalogue('residences-meublees', items, new Map());
  assert.ok(html.includes('Aucune annonce pour le moment'));
  assert.ok(html.includes('wa.me/2250797388202'));
  assert.strictEqual((html.match(/class="rz-card"/g) || []).length, 2);
});

test('lieux : liste complète du Grand Abidjan, carte rattachée à quartier + commune', () => {
  const html = renderCatalogue('residences-meublees', [bien(1, 'court-sejour', { quartier: 'ANGRE CAFEIER 5' })], new Map());
  assert.match(html, /<option value="yopougon">Yopougon<\/option>/);
  assert.match(html, /<option value="grand-bassam">Grand-Bassam<\/option>/);
  assert.match(html, /<optgroup label="Quartiers">/);
  assert.match(html, /data-quartier="angre cocody"/);
});

test('automobile : toutes les marques et tous les types proposés', () => {
  const car = { id: 1, slug: 'x', url: '/vehicules-vente/x', category: 'vente', brand: 'LAND CRUISER', model: '70',
    year: 2022, type: 'SUV', price: 1000, status: 'available', photos: [] };
  const html = renderCatalogue('vehicules-vente', [car], new Map());
  assert.match(html, /<select name="marque"/);
  for (const m of ['peugeot', 'hyundai', 'mercedes-benz', 'byd']) assert.ok(html.includes(`<option value="${m}">`), m);
  assert.ok(html.includes('<option value="pick-up">') && html.includes('<option value="berline">'));
  assert.match(html, /data-marque="toyota"/);
});

test('aucun résultat après filtrage : bouton WhatsApp « on cherche pour vous »', () => {
  const html = renderCatalogue('residences-meublees', [bien(1, 'court-sejour')], new Map());
  const nomatch = html.slice(html.indexOf('id="rz-nomatch"'));
  assert.ok(nomatch.slice(0, nomatch.indexOf('</div>')).includes('wa.me/2250797388202'));
});
