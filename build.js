const fs = require('node:fs');
const path = require('node:path');
const { CATEGORIES } = require('./lib/categories');
const { loadCategory, groupItems } = require('./lib/data');
const { renderDetail } = require('./lib/render/detail');
const { renderLanding, landingUrl } = require('./lib/render/landing');
const { loadArticles } = require('./lib/blog');
const { renderArticle } = require('./lib/render/article');
const { renderBlogIndex } = require('./lib/render/blog-index');
const { buildSitemap } = require('./lib/sitemap');
const { copyStatic } = require('./lib/copy-static');
const { buildKb } = require('./lib/kb');
const { makeThumbs } = require('./lib/thumbs');
const { applyShell } = require('./lib/render/shell');
const { renderCatalogue, renderImmoHub, optionsFor, unitFor } = require('./lib/render/catalogue');
const { renderHome } = require('./lib/render/home');
const { pickLatest } = require('./lib/latest');
const { PAGES } = require('./lib/pages');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const TODAY = new Date().toISOString().slice(0, 10);

const writtenPaths = new Set();

function writePage(urlPath, html) {
  const file = path.join(DIST, urlPath.replace(/^\//, '') + '.html');
  // Collision guard: fail loudly if two pages resolve to the same output file
  // (e.g. a detail slug colliding with a landing slug) rather than silently
  // overwriting one with the other.
  if (writtenPaths.has(file)) {
    throw new Error(`page collision: two pages map to the same output file: ${file} (url ${urlPath})`);
  }
  writtenPaths.add(file);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html, 'utf8');
}

function rmDist() {
  // Windows: a watcher/dev server holding a handle inside dist/ can make a
  // single rmSync throw EBUSY/ENOTEMPTY/EPERM. Retry with a short backoff so a
  // transient lock (e.g. a live-reload watcher) has time to release.
  if (!fs.existsSync(DIST)) return;
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      fs.rmSync(DIST, { recursive: true, force: true, maxRetries: 5, retryDelay: 120 });
      return;
    } catch (err) {
      if (attempt === 7) throw err;
      // brief synchronous backoff before retrying
      const until = Date.now() + 150;
      while (Date.now() < until) { /* spin */ }
    }
  }
}

async function run() {
  rmDist();
  copyStatic(ROOT, DIST);
  // Menu + pied de page communs sur les pages statiques (hors admin / carte OG)
  for (const f of fs.readdirSync(DIST).filter(f => f.endsWith('.html') && !['admin.html', 'og-card.html'].includes(f))) {
    const file = path.join(DIST, f);
    fs.writeFileSync(file, applyShell(fs.readFileSync(file, 'utf8')), 'utf8');
  }

  // Vignettes des cartes (photo principale de chaque annonce)
  const t0 = Date.now();
  const firstPhotos = Object.keys(CATEGORIES).flatMap(k => loadCategory(k).map(it => (it.photos && it.photos[0]) || it.photo));
  const thumbs = await makeThumbs(DIST, firstPhotos);
  console.log(`[thumbs] ${thumbs.size} vignettes en ${((Date.now() - t0) / 1000).toFixed(1)}s`);

  const sitemap = [
    { path: '/', priority: '1.0', changefreq: 'weekly' },
    { path: '/vehicules-vente', priority: '0.9' }, { path: '/vehicules-location', priority: '0.8' },
    { path: '/immobilier', priority: '0.9' }, { path: '/ameublement', priority: '0.8' },
    { path: '/vendre-vehicule', priority: '0.6' }, { path: '/about', priority: '0.5' },
    { path: '/directeur', priority: '0.5' }, { path: '/contact', priority: '0.7' }
  ];

  for (const key of Object.keys(CATEGORIES)) {
    const cfg = CATEGORIES[key];
    const items = loadCategory(key);

    // detail pages
    for (const item of items) {
      const related = items.filter(r => r.slug !== item.slug && r[cfg.groupBy] === item[cfg.groupBy] && r.status !== 'sold').slice(0, 3);
      writePage(item.url, renderDetail(item, key, related, thumbs));
      sitemap.push({ path: item.url, priority: '0.7', changefreq: 'weekly' });
    }

    // landing pages (only groups with >=1 item)
    for (const [value, group] of groupItems(items, cfg.groupBy)) {
      const url = landingUrl(key, cfg.groupBy, value);
      writePage(url, renderLanding(key, cfg.groupBy, value, group, thumbs));
      sitemap.push({ path: url, priority: '0.7', changefreq: 'weekly' });
    }
    console.log(`[build] ${key}: ${items.length} fiches + ${groupItems(items, cfg.groupBy).size} landing`);
  }

  // Pages catalogue (annonces dans le HTML + filtres) et aiguillage /immobilier
  const all = Object.keys(CATEGORIES).flatMap(k => loadCategory(k));
  const byPage = {};
  for (const key of Object.keys(PAGES)) {
    const page = PAGES[key];
    byPage[key] = all.filter(page.filter);
    writePage(page.url, renderCatalogue(key, all, thumbs));
    if (!sitemap.some(e => e.path === page.url)) sitemap.push({ path: page.url, priority: '0.9', changefreq: 'weekly' });
  }
  writePage('/immobilier', renderImmoHub(byPage, thumbs));

  // Accueil : onglets de recherche (ordre du spec), dernières annonces, témoignages
  const HOME_TABS = [
    ['vehicules-vente', 'Voiture à vendre', ['marque', 'type']],
    ['vehicules-location', 'Location auto', ['marque', 'type']],
    ['residences-meublees', 'Résidence meublée', ['quartier']],
    ['location-maisons', 'Maison à louer', ['quartier']],
    ['vente-immobiliere', 'Achat maison', ['quartier']],
    ['ameublement', 'Meubles', ['room']]
  ];
  const tabs = HOME_TABS.map(([key, label, names]) => {
    const page = PAGES[key];
    const items = byPage[key];
    return {
      id: key, label, target: page.url,
      fields: names.map(name => ({ name, options: optionsFor(name, items, page) })),
      steps: optionsFor('max', items, page).map(o => Number(o.value)),
      unit: unitFor(page, items),
      count: items.filter(i => (i.status || i.statut) !== 'sold').length
    };
  });
  const byCategory = {};
  for (const k of Object.keys(CATEGORIES)) byCategory[k] = loadCategory(k);
  const tFile = path.join(ROOT, 'data', 'temoignages.json');
  const testimonials = fs.existsSync(tFile) ? JSON.parse(fs.readFileSync(tFile, 'utf8')) : [];
  writePage('/index', renderHome({ latest: pickLatest(byCategory), testimonials, tabs }, thumbs));
  console.log(`[build] catalogue: ${Object.keys(PAGES).length} pages + /immobilier`);

  // Blog
  const articles = loadArticles();
  if (articles.length) {
    writePage('/blog', renderBlogIndex(articles));
    sitemap.push({ path: '/blog', priority: '0.6', changefreq: 'weekly' });
    for (const a of articles) {
      writePage(a.url, renderArticle(a));
      sitemap.push({ path: a.url, priority: '0.6', changefreq: 'monthly' });
    }
    console.log(`[build] blog: ${articles.length} articles + /blog`);
  }

  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), buildSitemap(sitemap, TODAY), 'utf8');
  console.log(`[build] sitemap: ${sitemap.length} URLs → dist/`);

  // Connaissance de l'assistant Razaki
  const kb = buildKb({
    vente: loadCategory('vente'),
    location: loadCategory('location'),
    immobilier: loadCategory('immobilier'),
    ameublement: loadCategory('ameublement'),
    articles: loadArticles()
  });
  fs.writeFileSync(path.join(DIST, 'assistant-kb.txt'), kb, 'utf8');
  console.log(`[build] assistant-kb.txt écrit (${kb.length} caractères)`);
}

run().catch(err => { console.error(err); process.exit(1); });
