// Carte d'annonce commune (catalogue, accueil, aiguillage, articles similaires).
// Les attributs data-* servent aux filtres côté navigateur (js/filter-core.js).
const { esc } = require('./esc');
const { CATEGORIES, fmtPrice } = require('../categories');
const { slugify } = require('../slugify');
const { ZONES, MARQUES, TYPES_AUTO, tagsFor } = require('../lists');
const { niceTitle } = require('./plain');
const { thumbFor } = require('../thumbs');

const isSold = it => (it.status || it.statut) === 'sold';

// « 1 JOUR », « JOUR », « /mois », « /nuit » → « / jour », « / mois »…
function unitLabel(u) {
  const s = String(u || '').trim().toLowerCase().replace(/^\/\s*/, '').replace(/^1\s+/, '');
  return s ? ` / ${s}` : '';
}

function priceOf(item) {
  if (item.category === 'vente') return { value: item.price, unit: '' };
  if (item.category === 'location') return { value: item.priceDay, unit: ' / jour' };
  if (item.category === 'immobilier') return { value: item.prix, unit: unitLabel(item.unite) };
  return { value: item.prix, unit: '' };
}

const FORMULES = { chauffeur: 'avec chauffeur', 'sans-chauffeur': 'sans chauffeur' };

function subline(item) {
  const km = Number(item.km) > 0 ? `${new Intl.NumberFormat('fr-FR').format(item.km).replace(/\s/g, ' ')} km` : null;
  const parts = {
    vente: [km, item.fuel, item.transmission],
    location: [item.type, FORMULES[item.formule] || item.formule, item.places ? `${item.places} places` : null],
    immobilier: [item.quartier && niceTitle(item.quartier, 'lieu'), item.chambres ? `${item.chambres} chambre${item.chambres > 1 ? 's' : ''}` : null, item.surface ? `${item.surface} m²` : null],
    ameublement: []
  }[item.category] || [];
  return parts.filter(v => v != null && v !== '').join(', ');
}

function renderCard(item, thumbs) {
  const cfg = CATEGORIES[item.category];
  const title = niceTitle(cfg.h1(item), item.category);
  const src = (item.photos && item.photos[0]) || item.photo || '';
  const { value, unit } = priceOf(item);
  const hasPrice = value != null && value !== '' && Number(value) > 0;
  const isAuto = item.category === 'vente' || item.category === 'location';
  // Plusieurs valeurs séparées par des espaces : « angre cocody » (quartier + commune).
  const tags = (text, list) => {
    const t = tagsFor(text, list);
    return t.length ? t.join(' ') : (text ? slugify(text) : '');
  };
  const data = {
    quartier: item.quartier ? tags(item.quartier, ZONES) : '',
    chambres: item.chambres,
    type: isAuto && item.type ? tags(item.type, TYPES_AUTO) : item.type,
    marque: isAuto ? tagsFor(`${item.brand || ''} ${item.model || ''}`, MARQUES).join(' ') : '',
    fuel: item.fuel, transmission: item.transmission, room: item.room, formule: item.formule, mode: item.mode
  };
  const raw = new Set(['chambres', 'mode', 'quartier', 'marque']);
  const attrs = Object.entries(data)
    .filter(([, v]) => v != null && v !== '')
    .map(([k, v]) => ` data-${k}="${esc(raw.has(k) || (k === 'type' && isAuto) ? String(v) : slugify(v))}"`)
    .join('');
  const media = src
    ? `<img src="${esc(thumbFor(thumbs, src))}" alt="${esc(title)}" loading="lazy" width="600" height="450">`
    : '<div class="rz-card-noimg" aria-hidden="true"><span>Photo à venir</span></div>';
  const badge = isSold(item)
    ? `<span class="rz-badge rz-badge-sold">${item.category === 'vente' ? 'Vendu' : 'Indisponible'}</span>`
    : '';
  const sub = subline(item);
  return `<a class="rz-card" href="${esc(item.url)}" data-prix="${hasPrice ? Number(value) : ''}"${attrs}>
  <div class="rz-card-media">${media}${badge}</div>
  <div class="rz-card-body">
    <h3 class="rz-card-title">${esc(title)}</h3>
    ${sub ? `<p class="rz-card-sub">${esc(sub)}</p>` : ''}
    <p class="rz-card-price">${hasPrice ? esc(fmtPrice(value)) + `<span>${esc(unit)}</span>` : 'Prix sur demande'}</p>
  </div>
</a>`;
}

module.exports = { renderCard, isSold, unitLabel, priceOf, subline };
