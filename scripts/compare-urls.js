#!/usr/bin/env node
// Compare deux sitemap.xml et liste les URL présentes dans le premier
// (référence, ex. build de main) mais absentes du second (build de la branche).
// Usage : node scripts/compare-urls.js <ancien-sitemap.xml> <nouveau-sitemap.xml>
// Code de sortie 1 s'il manque au moins une URL.
const fs = require('node:fs');

function locs(file) {
  const xml = fs.readFileSync(file, 'utf8');
  return new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim().replace(/\/$/, '')));
}

const [oldFile, newFile] = process.argv.slice(2);
if (!oldFile || !newFile) {
  console.error('Usage : node scripts/compare-urls.js <ancien-sitemap.xml> <nouveau-sitemap.xml>');
  process.exit(2);
}
const before = locs(oldFile);
const after = locs(newFile);
const missing = [...before].filter(u => !after.has(u)).sort();
const added = [...after].filter(u => !before.has(u)).sort();

console.log(`${missing.length} URL disparue${missing.length > 1 ? 's' : ''}`);
missing.forEach(u => console.log('  - ' + u));
console.log(`${added.length} URL nouvelle${added.length > 1 ? 's' : ''}`);
added.forEach(u => console.log('  + ' + u));
process.exit(missing.length ? 1 : 0);
