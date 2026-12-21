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
    <button class="rz-btn rz-btn-gold" type="submit">Rechercher</button>
  </form>`;
}

function testimonialCard(t) {
  return `<div class="testimonial-card">
        <div class="testimonial-stars">★★★★★</div>
        <p class="testimonial-text">${esc(t.texte)}</p>
        <div class="testimonial-author">
          <div class="testimonial-avatar" style="width:48px;height:48px;border-radius:50%;background:${esc(t.couleur)};color:${esc(t.couleurTexte || '#fff')};display:flex;align-items:center;justify-content:center;font-family:var(--font-display);font-size:1.2rem;font-weight:700;flex-shrink:0">${esc(t.initiale)}</div>
          <div>
            <div class="testimonial-name">${esc(t.nom)}</div>
            <div class="testimonial-role">${esc(t.role)}</div>
          </div>
        </div>
      </div>`;
}

function renderHome({ latest, testimonials, tabs }, thumbs) {
  const frag = loadFragments('home');
  const tabButtons = tabs.map((t, i) =>
    `<button type="button" class="rz-tab" role="tab" id="tab-${esc(t.id)}" aria-controls="panel-${esc(t.id)}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(t.label)}</button>`).join('');
  const temoignages = testimonials.length ? `
<section class="section" id="temoignages" style="background:var(--white)">
  <div class="container">
    <div class="section-header">
      <span class="eyebrow">Ils nous font confiance</span>
      <h2>Ce que disent nos clients</h2>
      <p>Des Ivoiriens qui ont fait confiance à RAZAK Multi Service pour leurs projets.</p>
    </div>
    <div class="grid-3">${testimonials.map(testimonialCard).join('')}</div>
  </div>
</section>` : '';
  const main = `
<section class="rz-hero rz-hero-home"><div class="container">
  <div class="hero-eyebrow">🇨🇮 Abidjan, Côte d'Ivoire</div>
  <h1>Votre partenaire <span class="gold">de confiance</span> en Côte d'Ivoire</h1>
  <p>Automobile, immobilier et ameublement — RAZAK Multi Service vous accompagne dans vos projets avec sérieux, clarté et professionnalisme.</p>
  <div class="rz-search">
    <div class="rz-tabs" role="tablist" aria-label="Que cherchez-vous ?">${tabButtons}</div>
    ${tabs.map(tabPanel).join('')}
  </div>
</div></section>
${frag.stats || ''}
<section class="rz-section"><div class="container">
  <div class="rz-section-head"><h2>Dernières annonces</h2></div>
  <div class="rz-grid rz-grid-3">${latest.map(it => renderCard(it, thumbs)).join('')}</div>
</div></section>
${frag.poles || ''}
${frag.directeur || ''}
${frag.valeurs || ''}
${temoignages}
<section class="rz-section" style="padding-top:${testimonials.length ? '0' : '48px'}"><div class="container" style="text-align:center">
  <div style="padding:32px;background:var(--off-white);border-radius:var(--radius-lg)">
    <p style="color:var(--gray-600);font-size:1rem;margin-bottom:16px">Vous êtes client RAZAK ? Partagez votre expérience sur WhatsApp.</p>
    <a href="${WA_TEMOIGNAGE}" target="_blank" rel="noopener" class="btn btn-navy">📱 Laisser un témoignage</a>
  </div>
</div></section>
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
