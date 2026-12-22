// Pages de catalogue (annonces écrites dans le HTML + filtres navigateur)
// et page d'aiguillage /immobilier.
const fs = require('node:fs');
const path = require('node:path');
const { renderPage } = require('./layout');
const { esc } = require('./esc');
const { renderCard, isSold } = require('./card');
const { PAGES } = require('../pages');
const { budgetSteps } = require('../ranges');
const { slugify } = require('../slugify');
const { fmtPrice } = require('../categories');
const { thumbFor } = require('../thumbs');
const { stripEmoji } = require('./plain');
const { SITE } = require('../schema');
const { ZONES, MARQUES, TYPES_AUTO } = require('../lists');

const WA = 'https://wa.me/2250797388202';
const CONTENT_DIR = path.join(__dirname, '..', '..', 'content', 'pages');

// content/pages/<key>.html : blocs repris mot pour mot des anciennes pages,
// séparés par <!--styles--> <!--intro--> <!--extra--> <!--script-->.
function loadFragments(key) {
  const file = path.join(CONTENT_DIR, key + '.html');
  const out = { styles: '', intro: '', extra: '', script: '' };
  if (!fs.existsSync(file)) return out;
  // Marqueurs sans espace (<!--nom-->) : les commentaires HTML ordinaires
  // (<!-- HERO -->) ne sont pas des marqueurs.
  const parts = fs.readFileSync(file, 'utf8').split(/<!--([a-z][a-z-]*)-->/);
  for (let i = 1; i < parts.length; i += 2) out[parts[i]] = stripEmoji(parts[i + 1].trim());
  return out;
}

const FIELD_LABELS = {
  quartier: 'Lieu', chambres: 'Chambres', type: 'Type', fuel: 'Carburant',
  transmission: 'Boîte', room: 'Pièce', formule: 'Formule', max: 'Budget max', marque: 'Marque'
};
const FORMULE_LABELS = { chauffeur: 'Avec chauffeur', 'sans-chauffeur': 'Sans chauffeur' };

function priceValue(item, page) {
  const v = Number(item[page.priceField]);
  return Number.isFinite(v) && v > 0 ? v : null;
}

function unitFor(page, items) {
  if (page.priceField === 'priceDay') return ' / jour';
  const u = items.map(i => String(i.unite || '').toLowerCase()).find(Boolean) || '';
  if (/mois/.test(u)) return ' / mois';
  if (/jour|nuit/.test(u)) return ' / jour';
  return '';
}

function optionTags(options) {
  const opt = o => `<option value="${esc(o.value)}">${esc(o.label)}</option>`;
  if (!options.some(o => o.group)) return options.map(opt).join('');
  const groups = [];
  for (const o of options) {
    let g = groups.find(x => x.name === o.group);
    if (!g) groups.push(g = { name: o.group, items: [] });
    g.items.push(o);
  }
  return groups.map(g => `<optgroup label="${esc(g.name)}">${g.items.map(opt).join('')}</optgroup>`).join('');
}

function selectField(name, options) {
  if (!options.length) return '';
  const opts = optionTags(options);
  return `<div class="rz-field"><label for="f-${name}">${FIELD_LABELS[name]}</label>
    <select name="${name}" id="f-${name}"><option value="">Tous</option>${opts}</select></div>`;
}

function optionsFor(field, items, page) {
  if (field === 'max') {
    const unit = unitFor(page, items);
    return budgetSteps(items.map(i => priceValue(i, page)))
      .map(v => ({ value: String(v), label: `Jusqu'à ${fmtPrice(v)}${unit}` }));
  }
  if (field === 'chambres') {
    const max = Math.max(0, ...items.map(i => Number(i.chambres) || 0));
    return Array.from({ length: Math.min(max, 5) }, (_, i) => ({
      value: String(i + 1), label: `${i + 1} chambre${i ? 's' : ''} et plus`
    }));
  }
  // Listes de référence complètes (Grand Abidjan, toutes marques, tous types)
  if (field === 'quartier') return ZONES.map(({ value, label, group }) => ({ value, label, group }));
  if (field === 'marque') return MARQUES.map(({ value, label }) => ({ value, label }));
  if (field === 'type' && (page.category === 'vente' || page.category === 'location')) {
    return TYPES_AUTO.map(({ value, label }) => ({ value, label }));
  }
  const seen = new Map();
  for (const it of items) {
    const raw = it[field];
    if (raw == null || raw === '') continue;
    const value = slugify(raw);
    if (!seen.has(value)) seen.set(value, field === 'formule' ? (FORMULE_LABELS[value] || raw) : raw);
  }
  return [...seen].map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, 'fr'));
}

function sortForDisplay(items) {
  return [...items].sort((a, b) => (isSold(a) - isSold(b)) || (Number(b.id) - Number(a.id)));
}

function renderCatalogue(pageKey, allItems, thumbs) {
  const page = PAGES[pageKey];
  const items = sortForDisplay(allItems.filter(page.filter));
  const frag = loadFragments(pageKey);
  const available = items.filter(i => !isSold(i)).length;
  const fields = page.filters.map(f => selectField(f, optionsFor(f, items, page))).join('');
  const waEmpty = `<div class="rz-empty"><p>Aucune annonce pour le moment.</p><a class="rz-btn rz-btn-wa" href="${WA}?text=${encodeURIComponent(`Bonjour RAZAK, je cherche : ${page.label}`)}" target="_blank" rel="noopener">Dites-nous ce que vous cherchez sur WhatsApp</a></div>`;
  // Tout est vendu/indisponible : on le dit, et on garde les cartes grisées (spec §6).
  const grid = items.length
    ? `${available === 0 ? waEmpty : ''}<div class="rz-grid" id="rz-grid">${items.map(it => renderCard(it, thumbs)).join('')}</div>
  <div class="rz-empty" id="rz-nomatch" hidden><p>Aucune annonce ne correspond à ces critères pour le moment. Dites-nous ce que vous cherchez : RAZAK peut le trouver pour vous.</p><a class="rz-btn rz-btn-wa" href="${WA}?text=${encodeURIComponent(`Bonjour RAZAK, je cherche : ${page.label}`)}" target="_blank" rel="noopener">Demander sur WhatsApp</a> <a class="rz-btn rz-btn-navy" href="${page.url}">Voir toutes les annonces</a></div>`
    : `<div class="rz-empty"><p>Aucune annonce pour le moment.</p><a class="rz-btn rz-btn-wa" href="${WA}?text=${encodeURIComponent(`Bonjour RAZAK, je cherche : ${page.label}`)}" target="_blank" rel="noopener">Dites-nous ce que vous cherchez sur WhatsApp</a></div>`;
  const isImmo = page.category === 'immobilier';
  const crumbs = isImmo
    ? `<a href="/">Accueil</a> › <a href="/immobilier">Immobilier</a> › <span class="current">${esc(page.label)}</span>`
    : `<a href="/">Accueil</a> › <span class="current">${esc(page.label)}</span>`;
  const immoCta = isImmo && !frag.extra ? `
<section class="rz-section"><div class="container"><div class="rz-cta">
  <div><h2>Vous ne trouvez pas votre bien ?</h2><p>Décrivez-nous ce que vous cherchez : quartier, budget, nombre de chambres.</p></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="rz-btn rz-btn-wa" href="${WA}?text=${encodeURIComponent(`Bonjour RAZAK, je cherche : ${page.label}`)}" target="_blank" rel="noopener">Écrire sur WhatsApp</a><a class="rz-btn rz-btn-ghost" href="/immobilier">Questions fréquentes</a></div>
</div></div></section>` : '';
  const main = `
<section class="rz-hero"><div class="container">
  <div class="page-breadcrumb">${crumbs}</div>
  <h1>${esc(page.h1)}</h1>
  <p><span class="rz-count">${available} annonce${available > 1 ? 's' : ''} disponible${available > 1 ? 's' : ''}</span></p>
</div></section>
<section class="rz-section" style="padding-top:0"><div class="container">
  ${items.length && fields ? `<form class="rz-filters" method="get" action="${page.url}" id="rz-filters">${fields}
    <button class="rz-btn rz-btn-navy" type="submit">Filtrer</button></form>` : ''}
  <div class="rz-results-bar" hidden aria-live="polite"><span id="rz-result-count"></span></div>
  ${grid}
</div></section>
${frag.intro}
${frag.extra}
${immoCta}
${frag.script}
<script src="/js/filter-core.js"></script>
<script src="/js/catalogue.js"></script>`;
  return renderPage({
    title: page.title, description: page.description, canonical: SITE + page.url,
    image: ogImageOf(items), headExtra: frag.styles, main
  });
}

function ogImageOf(items) {
  const withPhoto = items.find(i => (i.photos && i.photos[0]) || i.photo);
  return withPhoto ? SITE + ((withPhoto.photos && withPhoto.photos[0]) || withPhoto.photo) : undefined;
}

const HUB_TILES = [
  { key: 'residences-meublees', text: 'Studios et résidences meublées en court séjour, à la journée.' },
  { key: 'location-maisons', text: 'Maisons, villas et appartements à louer au mois.' },
  { key: 'vente-immobiliere', text: 'Maisons, villas et appartements à vendre.' }
];

function renderImmoHub(byPage, thumbs) {
  const frag = loadFragments('immobilier');
  const tiles = HUB_TILES.map(({ key, text }) => {
    const page = PAGES[key];
    const items = (byPage[key] || []).filter(i => !isSold(i));
    const n = items.length;
    const photo = items.map(i => (i.photos && i.photos[0]) || i.photo).find(Boolean);
    return `<a class="rz-tile" href="${page.url}">
    <span class="rz-tile-photo">${photo ? `<img src="${esc(thumbFor(thumbs, photo))}" alt="" width="600" height="800">` : '<span>Photos à venir</span>'}</span>
    <h3>${esc(page.label)}</h3><p>${esc(text)}</p>
    <p class="rz-tile-count">${n} annonce${n > 1 ? 's' : ''}</p></a>`;
  }).join('');
  const main = `
<section class="rz-hero"><div class="container">
  <div class="page-breadcrumb"><a href="/">Accueil</a> › <span class="current">Immobilier</span></div>
  <h1>Trouvez votre bien idéal</h1>
  <p>Vente, location, court et long séjour — tous les biens du Grand Abidjan sélectionnés avec soin par RAZAK Multi Service.</p>
</div></section>
<section class="rz-section"><div class="container"><div class="rz-tiles">${tiles}</div></div></section>
${frag.intro}
${frag.extra}
<script src="/js/catalogue.js"></script>`;
  return renderPage({
    title: 'Immobilier à Abidjan — Vente & Location Appartements, Villas | RAZAK Multi Service',
    description: 'Trouvez votre bien immobilier à Abidjan : vente, location, court séjour. Appartements, villas, maisons à Cocody, Riviera, Angré, Plateau, Marcory — RAZAK Multi Service vous accompagne.',
    canonical: SITE + '/immobilier', headExtra: frag.styles, main
  });
}

module.exports = { renderCatalogue, renderImmoHub, loadFragments, optionsFor, unitFor, optionTags };
