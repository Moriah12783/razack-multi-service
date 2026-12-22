// Page d'accueil générée : recherche à onglets, dernières annonces,
// sections reprises de l'ancien index.html, témoignages tirés de
// data/temoignages.json (liste vide = section masquée).
const { renderPage } = require('./layout');
const { esc } = require('./esc');
const { renderCard } = require('./card');
const { loadFragments, optionTags } = require('./catalogue');
const { fmtPrice } = require('../categories');
const { SITE } = require('../schema');

const WA = 'https://wa.me/2250797388202';
const WA_TEMOIGNAGE = WA + '?text=Bonjour%20RAZAK%2C%20je%20souhaite%20partager%20mon%20t%C3%A9moignage%20sur%20votre%20service.';
const FIELD_LABELS = { quartier: 'Lieu', type: 'Type', room: 'Pièce', marque: 'Marque' };

function tabPanel(tab, i) {
  // tab.fields = [{ name, options }] ; ancien format (field + options) accepté.
  const fields = tab.fields || (tab.options && tab.options.length ? [{ name: tab.field, options: tab.options }] : []);
  const fieldHtml = fields.filter(f => f.options.length).map(f => {
    const id = `s-${esc(tab.id)}-${esc(f.name)}`;
    return `<div class="rz-field"><label for="${id}">${FIELD_LABELS[f.name] || 'Critère'}</label><select name="${esc(f.name)}" id="${id}"><option value="">Tous</option>${optionTags(f.options)}</select></div>`;
  }).join('');
  const steps = tab.steps.map(v => `<option value="${v}">Jusqu'à ${fmtPrice(v)}${esc(tab.unit || '')}</option>`).join('');
  return `<form class="rz-search-form" method="get" action="${esc(tab.target)}" role="tabpanel" id="panel-${esc(tab.id)}" aria-labelledby="tab-${esc(tab.id)}"${i ? ' hidden' : ''}>
    ${fieldHtml}
    ${tab.steps.length ? `<div class="rz-field"><label for="s-${esc(tab.id)}-max">Budget max</label><select name="max" id="s-${esc(tab.id)}-max"><option value="">Tous</option>${steps}</select></div>` : ''}
    <button class="rz-btn rz-btn-navy" type="submit">Rechercher</button>
    <a class="rz-more" href="${esc(tab.target)}">Tout voir${tab.count ? ` (${tab.count})` : ''}</a>
  </form>`;
}

// Les trois métiers : chaque grande photo ouvre la recherche correspondante.
const UNIVERS = [
  { key: 'automobile', label: 'Automobile', targets: ['/vehicules-vente', '/vehicules-location'], photo: '/images/univers/automobile.webp',
    text: 'Achetez, louez ou vendez votre véhicule avec un accompagnement personnalisé et des prix transparents.' },
  { key: 'immobilier', label: 'Immobilier', targets: ['/residences-meublees', '/location-maisons', '/vente-immobiliere'], photo: '/images/univers/immobilier.webp',
    text: 'Trouvez votre bien idéal dans le Grand Abidjan — vente, location longue ou courte durée.' },
  { key: 'ameublement', label: 'Ameublement', targets: ['/ameublement'], photo: '/images/univers/ameublement.webp',
    text: 'Équipez votre maison ou bureau avec style. Meubles, décoration et packs ameublement complets.' }
];

const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;

function universPanel(u, i, tabs) {
  const n = tabs.filter(t => u.targets.includes(t.target)).reduce((sum, t) => sum + (t.count || 0), 0);
  return `<button type="button" class="rz-pan" data-univers="${u.key}" aria-pressed="${i === 0}">
      <span class="rz-pan-photo"><img src="${u.photo}" alt="" width="860" height="1080"${i === 0 ? ' fetchpriority="high"' : ''}></span>
      <span class="rz-pan-name">${u.label}</span>${n ? `
      <span class="rz-pan-count">${plural(n, 'annonce')}</span>` : ''}
    </button>`;
}

function testimonialCard(t) {
  return `<figure class="rz-avis"><blockquote>${esc(t.texte)}</blockquote>
      <figcaption><strong>${esc(t.nom)}</strong><span>${esc(String(t.role).replace(/\s*·\s*/g, ', '))}</span></figcaption></figure>`;
}

function renderHome({ latest, testimonials, tabs }, thumbs) {
  const frag = loadFragments('home');
  const first = UNIVERS[0];
  const universOf = t => (UNIVERS.find(u => u.targets.includes(t.target)) || first).key;
  const tabButtons = tabs.map((t, i) =>
    `<button type="button" class="rz-tab" role="tab" id="tab-${esc(t.id)}" data-univers="${universOf(t)}" aria-controls="panel-${esc(t.id)}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"${universOf(t) === first.key ? '' : ' hidden'}>${esc(t.label)}</button>`).join('');
  const temoignages = testimonials.length ? `
<section class="rz-section" id="temoignages"><div class="container">
  <div class="rz-section-head"><h2>Ce que disent nos clients</h2><a class="rz-more" href="${WA_TEMOIGNAGE}" target="_blank" rel="noopener">Laisser un témoignage</a></div>
  <div class="rz-avis-grid">${testimonials.map(testimonialCard).join('')}</div>
</div></section>` : `
<section class="rz-section"><div class="container"><p>Vous êtes client RAZAK ? <a class="rz-more" href="${WA_TEMOIGNAGE}" target="_blank" rel="noopener">Laisser un témoignage</a></p></div></section>`;
  const main = `
<section class="rz-open">
  <div class="container rz-open-head">
    <h1>Votre partenaire de confiance en Côte d'Ivoire</h1>
    <p>Automobile, immobilier et ameublement — RAZAK Multi Service vous accompagne dans vos projets avec sérieux, clarté et professionnalisme.</p>
  </div>
  <div class="container rz-trip" role="group" aria-label="Nos trois métiers">
    ${UNIVERS.map((u, i) => universPanel(u, i, tabs)).join('')}
  </div>
  <div class="container rz-finder">
    <div class="rz-finder-head"><div class="rz-tabs" role="tablist" aria-label="Que cherchez-vous ?">${tabButtons}</div>
    ${UNIVERS.map((u, i) => `<p class="rz-finder-text" data-univers="${u.key}"${i ? ' hidden' : ''}>${esc(u.text)}</p>`).join('')}</div>
    ${tabs.map(tabPanel).join('')}
  </div>
</section>
<section class="rz-section rz-section-mist"><div class="container">
  <div class="rz-section-head"><h2>Dernières annonces</h2></div>
  <div class="rz-grid rz-grid-3">${latest.map(it => renderCard(it, thumbs)).join('')}</div>
</div></section>
${frag.processus || ''}
${frag.directeur || ''}
${frag.valeurs || ''}
${frag.stats || ''}
${temoignages}
${frag.after || ''}
<script src="/js/home-search.js"></script>
<script src="/js/catalogue.js"></script>`;
  return renderPage({
    title: "RAZAK Multi Service — Automobile, Immobilier & Ameublement à Abidjan | Côte d'Ivoire",
    description: 'Votre partenaire de confiance à Abidjan : achat/vente de véhicules, location avec ou sans chauffeur, immobilier et ameublement. Cocody, Plateau, Marcory, Riviera, Angré. WhatsApp +225 07 97 38 82 02.',
    canonical: SITE + '/', image: SITE + '/images/og-image.jpg', headExtra: frag.head || '', main
  });
}

module.exports = { renderHome };
