const { test } = require('node:test');
const assert = require('node:assert');
const { NAV_HTML, FOOTER_HTML, applyShell } = require('../lib/render/shell');

test('NAV_HTML contient les sous-menus et le bouton WhatsApp', () => {
  for (const href of ['/residences-meublees', '/location-maisons', '/vente-immobiliere', '/immobilier',
    '/vehicules-vente', '/vehicules-location', '/vendre-vehicule', '/ameublement', '/blog', '/contact']) {
    assert.ok(NAV_HTML.includes(`href="${href}"`), href);
  }
  assert.ok(NAV_HTML.includes('wa.me/2250797388202'));
  assert.strictEqual((NAV_HTML.match(/class="rz-sub-toggle"[^>]*aria-expanded="false"/g) || []).length, 2);
});

test('FOOTER_HTML reprend les coordonnées réelles', () => {
  assert.ok(FOOTER_HTML.includes('Angré Caféier 5, Cocody, Abidjan'));
  assert.ok(FOOTER_HTML.includes('+225 07 97 38 82 02'));
  assert.ok(FOOTER_HTML.includes('href="/mentions-legales"'));
  assert.ok(FOOTER_HTML.includes('href="/residences-meublees"'));
});

const merci = `<!DOCTYPE html><html><head>
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/responsive.css">
</head><body>
<nav id="navbar"><div class="container"><a href="/immobilier">Immobilier</a></div></nav>
<main><h1>Merci pour votre message</h1></main>
<script src="js/main.js"></script>
</body></html>`;

test('applyShell remplace le menu et ajoute le pied de page manquant', () => {
  const out = applyShell(merci);
  assert.strictEqual((out.match(/<nav id="navbar"/g) || []).length, 1);
  assert.ok(out.includes('href="/residences-meublees"'));
  assert.strictEqual((out.match(/<footer/g) || []).length, 1);
  assert.ok(out.indexOf('<footer') < out.indexOf('js/main.js'));
  assert.ok(out.includes('/css/catalogue.css'));
});

test('applyShell remplace un pied de page existant sans le dupliquer', () => {
  const withFooter = merci.replace('<script', '<footer class="footer"><p>ancien</p></footer>\n<script');
  const out = applyShell(withFooter);
  assert.strictEqual((out.match(/<footer/g) || []).length, 1);
  assert.ok(!out.includes('ancien'));
});

test('applyShell ne touche pas au contenu principal', () => {
  assert.ok(applyShell(merci).includes('<h1>Merci pour votre message</h1>'));
});

test('applyShell est idempotent', () => {
  const once = applyShell(merci);
  assert.strictEqual(applyShell(once), once);
});
