const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const sharp = require('sharp');
const { makeThumbs, thumbFor } = require('../lib/thumbs');

test('makeThumbs crée un .webp de 600 px de large maximum', async () => {
  const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'rz-thumbs-'));
  fs.mkdirSync(path.join(dist, 'images', 'annonces'), { recursive: true });
  await sharp({ create: { width: 1200, height: 800, channels: 3, background: '#0A1F44' } })
    .png().toFile(path.join(dist, 'images', 'annonces', 'a.png'));
  const map = await makeThumbs(dist, ['/images/annonces/a.png', '/images/annonces/absente.jpg']);
  assert.strictEqual(map.get('/images/annonces/a.png'), '/images/thumbs/a.webp');
  assert.ok(!map.has('/images/annonces/absente.jpg'), 'une photo introuvable est ignorée');
  const meta = await sharp(path.join(dist, 'images', 'thumbs', 'a.webp')).metadata();
  assert.strictEqual(meta.width, 600);
  assert.strictEqual(meta.format, 'webp');
});

test('makeThumbs sans sharp renvoie une Map vide et écrit un avertissement [thumbs]', async () => {
  const warns = [];
  const orig = console.warn;
  console.warn = (...a) => warns.push(a.join(' '));
  try {
    const map = await makeThumbs('/nowhere', ['/images/annonces/a.jpg'], { sharpImpl: () => { throw new Error('no sharp'); } });
    assert.strictEqual(map.size, 0);
  } finally { console.warn = orig; }
  assert.ok(warns.some(w => w.includes('[thumbs]')), warns.join('|'));
});

test("thumbFor retombe sur l'original", () => {
  const m = new Map([['/images/annonces/a.jpg', '/images/thumbs/a.webp']]);
  assert.strictEqual(thumbFor(m, '/images/annonces/a.jpg'), '/images/thumbs/a.webp');
  assert.strictEqual(thumbFor(m, '/images/annonces/b.jpg'), '/images/annonces/b.jpg');
  assert.strictEqual(thumbFor(undefined, '/x.jpg'), '/x.jpg');
});
