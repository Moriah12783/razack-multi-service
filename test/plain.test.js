const { test } = require('node:test');
const assert = require('node:assert');
const { niceTitle, stripEmoji } = require('../lib/render/plain');

test('niceTitle : automobile, sigles et chiffres conservés', () => {
  assert.strictEqual(niceTitle('JETOUR T2 XWD TRAVEL 2026', 'vente'), 'Jetour T2 XWD Travel 2026');
  assert.strictEqual(niceTitle('MERCEDES-BENZ GLC 300 4MATIC 2022', 'vente'), 'Mercedes-Benz GLC 300 4MATIC 2022');
  assert.strictEqual(niceTitle('KIA SPORTAGE 2025 2025', 'vente'), 'Kia Sportage 2025');
  assert.strictEqual(niceTitle('BMW M440i xDRIVE 2021', 'vente'), 'BMW M440i xDRIVE 2021');
  assert.strictEqual(niceTitle('Location SUZIKI  2022', 'location'), 'Location Suzuki 2022');
});

test('niceTitle : meubles et biens en casse de phrase, accents rétablis', () => {
  assert.strictEqual(niceTitle('TABLE A MANGER + 6 CHAISES', 'ameublement'), 'Table à manger + 6 chaises');
  assert.strictEqual(niceTitle('MEUBLE TV', 'ameublement'), 'Meuble TV');
  assert.strictEqual(niceTitle("CANAPE D'ANGLE MODERNE", 'ameublement'), "Canapé d'angle moderne");
  assert.strictEqual(niceTitle('RESIDENCE MEUBLEE Studio moderne', 'immobilier'), 'Résidence meublée Studio moderne');
  assert.strictEqual(niceTitle('COCODY RIVIERA FAYA', 'lieu'), 'Cocody Riviera Faya');
  assert.strictEqual(niceTitle('Villa F6 prestige', 'immobilier'), 'Villa F6 prestige');
});

test('stripEmoji : texte nettoyé, scripts, © et étoiles de texte intacts', () => {
  assert.strictEqual(stripEmoji('<a>📱 Contacter</a>'), '<a>Contacter</a>');
  assert.strictEqual(stripEmoji('<i>🛋️</i><b>✉️ Écrire</b>'), '<i></i><b>Écrire</b>');
  assert.strictEqual(stripEmoji("Côte d'Ivoire 🇨🇮"), "Côte d'Ivoire");
  assert.strictEqual(stripEmoji('© 2026 — 5 > 3'), '© 2026 — 5 > 3');
  assert.strictEqual(stripEmoji('<script>var a="📱 x"</script>'), '<script>var a="📱 x"</script>');
  assert.strictEqual(stripEmoji('<a href="/x">Voir le mot →</a>'), '<a href="/x">Voir le mot</a>');
});

test("niceTitle retire un reste d'étiquette technique", () => {
  assert.strictEqual(niceTitle('HYUNDAI TUCSON ANNEE_7 2022', 'vente'), 'Hyundai Tucson 2022');
});
