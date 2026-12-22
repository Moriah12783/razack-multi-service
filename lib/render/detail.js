const { renderPage, esc } = require('./layout');
const { CATEGORIES, fmtPrice } = require('../categories');
const { productSchema, breadcrumbSchema, SITE } = require('../schema');
const { PAGES, pageForItem } = require('../pages');
const { renderCard, priceOf, subline } = require('./card');
const { niceTitle } = require('./plain');

const WA = 'https://wa.me/2250797388202?text=';
const MODES = { vente: 'Vente', location: 'Location', 'court-sejour': 'Court séjour' };
const NAME_SPECS = new Set(['Marque', 'Modèle', 'Quartier', 'Couleur']);

function gallery(item, name) {
  const photos = (item.photos && item.photos.length ? item.photos : [item.photo]).filter(Boolean);
  if (!photos.length) return '<div class="detail-noimg">Photo à venir</div>';
  return `<div class="detail-gallery">${photos.map((p, i) =>
    `<a href="${esc(p)}" target="_blank" rel="noopener"><img src="${esc(p)}" alt="${esc(name)}, photo ${i + 1}" loading="${i === 0 ? 'eager' : 'lazy'}" width="800" height="600"></a>`
  ).join('')}</div>`;
}

// Le prix principal est affiché en grand : inutile de le répéter dans le tableau.
function specRows(cfg, item, hasPrice) {
  return cfg.specs(item)
    .filter(s => s.label !== 'Prix' && !(s.label === 'Prix / jour' && hasPrice))
    .filter(s => !(/^Prix/.test(s.label) && s.value === 'Prix sur demande'))
    .map(s => {
      let value = s.value;
      if (s.label === 'Mode') value = MODES[value] || value;
      else if (s.label === 'Kilométrage') value = Number(item.km) > 0 ? `${new Intl.NumberFormat('fr-FR').format(item.km).replace(/\s/g, ' ')} km` : value;
      else if (NAME_SPECS.has(s.label)) value = niceTitle(value, 'lieu');
      return `<tr><th scope="row">${esc(s.label)}</th><td>${esc(value)}</td></tr>`;
    }).join('');
}

function renderDetail(item, key, related, thumbs) {
  const cfg = CATEGORIES[key];
  const page = PAGES[pageForItem({ ...item, category: key })];
  const canonical = SITE + item.url;
  const img = (item.photos && item.photos[0]) || item.photo;
  const ogImage = img ? SITE + img : undefined;
  const name = niceTitle(cfg.h1(item), key);
  const { value, unit } = priceOf({ ...item, category: key });
  const hasPrice = value != null && value !== '' && Number(value) > 0;
  const price = hasPrice ? `${esc(fmtPrice(value))}<span>${esc(unit)}</span>` : 'Prix sur demande';
  const sub = subline({ ...item, category: key });
  const sold = (item.status || item.statut) === 'sold';
  const soldText = key === 'vente' || key === 'ameublement' ? 'Vendu' : 'Indisponible';
  const wa = `${WA}${encodeURIComponent(`Bonjour RAZAK, je suis intéressé par : ${name} (${canonical})`)}`;
  const crumbs = [
    { name: 'Accueil', url: SITE + '/' },
    { name: page.label, url: SITE + page.url },
    { name: cfg.h1(item), url: canonical }
  ];
  const relatedHtml = related.length
    ? `<section class="rz-section rz-section-mist"><div class="container"><div class="rz-section-head"><h2>Dans le même esprit</h2><a class="rz-more" href="${page.url}">Tout voir</a></div><div class="rz-grid rz-grid-3">${
        related.map(r => renderCard(r, thumbs)).join('')
      }</div></div></section>`
    : '';
  const headExtra = `<script type="application/ld+json">${productSchema(item, key, canonical)}</script>
<script type="application/ld+json">${breadcrumbSchema(crumbs)}</script>`;
  const main = `
<div class="container rz-crumbs"><div class="page-breadcrumb">
  <a href="/">Accueil</a> › <a href="${page.url}">${esc(page.label)}</a> › <span class="current">${esc(name)}</span>
</div></div>
<section class="rz-detail-wrap"><div class="container rz-detail">
  <div>${gallery(item, name)}</div>
  <div class="rz-detail-aside">
    <h1>${esc(name)}</h1>
    ${sub ? `<p class="rz-detail-sub">${esc(sub)}</p>` : ''}
    <p class="rz-detail-price">${price}</p>
    ${sold ? `<p class="rz-detail-sold">${soldText}. D'autres annonces proches vous attendent plus bas.</p>`
      : `<a href="${wa}" target="_blank" rel="noopener" class="rz-btn rz-btn-wa rz-btn-full">Contacter sur WhatsApp</a>
    <a href="tel:+2250797388202" class="rz-btn rz-btn-ghost rz-btn-full">Appeler le 07 97 38 82 02</a>`}
    <table class="detail-specs">${specRows(cfg, item, hasPrice)}</table>
    ${item.desc ? `<div class="detail-desc">${esc(item.desc).replace(/\n/g, '<br>')}</div>` : ''}
  </div>
</div></section>
${relatedHtml}
${sold ? '' : `<div class="rz-bar"><span>${price}</span><a href="${wa}" target="_blank" rel="noopener" class="rz-btn rz-btn-wa">WhatsApp</a></div>`}`;
  return renderPage({ title: cfg.title(item), description: cfg.description(item), canonical, image: ogImage, headExtra, main });
}

module.exports = { renderDetail };
