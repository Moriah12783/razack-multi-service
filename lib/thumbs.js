// Vignettes WebP (600 px de large) pour les cartes d'annonces, générées au build.
// Les fiches gardent les photos d'origine. Si sharp manque ou échoue, le site
// se construit quand même avec les photos d'origine.
const fs = require('node:fs');
const path = require('node:path');

const WIDTH = 600;
const QUALITY = 72;
const CONCURRENCY = 8;

function loadSharp() { return require('sharp'); }

async function makeThumbs(distDir, photoPaths, { sharpImpl = loadSharp } = {}) {
  const map = new Map();
  let sharp;
  try { sharp = sharpImpl(); } catch (err) {
    console.warn(`[thumbs] sharp indisponible — photos d'origine utilisées (${err.message})`);
    return map;
  }
  const outDir = path.join(distDir, 'images', 'thumbs');
  fs.mkdirSync(outDir, { recursive: true });
  const queue = [...new Set(photoPaths.filter(Boolean))];
  let failed = 0;
  async function worker() {
    while (queue.length) {
      const src = queue.shift();
      const name = path.basename(src).replace(/\.[^.]+$/, '') + '.webp';
      try {
        await sharp(path.join(distDir, src.replace(/^\//, '')))
          .rotate()
          .resize({ width: WIDTH, withoutEnlargement: true })
          .webp({ quality: QUALITY })
          .toFile(path.join(outDir, name));
        map.set(src, '/images/thumbs/' + name);
      } catch (err) { failed++; }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  if (failed) console.warn(`[thumbs] ${failed} photo(s) non traitée(s) — original conservé`);
  return map;
}

function thumbFor(map, src) {
  return (map && map.get(src)) || src;
}

module.exports = { makeThumbs, thumbFor };
