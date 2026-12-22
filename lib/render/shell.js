// Menu et pied de page communs à TOUTES les pages : pages générées (layout.js)
// et pages statiques écrites à la main (applyShell, appliqué au build sur dist/).
const { stripEmoji } = require('./plain');

const WA = 'https://wa.me/2250797388202';

const NAV_HTML = `<nav id="navbar" class="rz-nav" aria-label="Navigation principale"><div class="container rz-nav-inner">
  <a href="/" class="rz-logo" aria-label="RAZAK Multi Service — accueil"><img src="/images/logo-razak-nav.png" alt="RAZAK Multi Service" width="142" height="180"></a>
  <button class="rz-burger" type="button" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="rz-menu"><span></span><span></span><span></span></button>
  <ul class="rz-menu" id="rz-menu">
    <li class="rz-has-sub">
      <button class="rz-sub-toggle" type="button" aria-expanded="false">Automobile <span aria-hidden="true">▾</span></button>
      <ul class="rz-sub">
        <li><a href="/vehicules-vente">Voitures à vendre</a></li>
        <li><a href="/vehicules-location">Location auto</a></li>
        <li><a href="/vendre-vehicule">Vendre ma voiture</a></li>
      </ul>
    </li>
    <li class="rz-has-sub">
      <button class="rz-sub-toggle" type="button" aria-expanded="false">Immobilier <span aria-hidden="true">▾</span></button>
      <ul class="rz-sub">
        <li><a href="/residences-meublees">Résidences meublées</a></li>
        <li><a href="/location-maisons">Location de maisons</a></li>
        <li><a href="/vente-immobiliere">Vente immobilière</a></li>
        <li class="rz-sub-all"><a href="/immobilier">Tout l'immobilier</a></li>
      </ul>
    </li>
    <li><a href="/ameublement">Ameublement</a></li>
    <li><a href="/blog">Blog</a></li>
    <li><a href="/contact">Contact</a></li>
    <li class="rz-menu-cta"><a href="${WA}" target="_blank" rel="noopener" class="rz-btn rz-btn-wa">WhatsApp</a></li>
  </ul>
</div></nav>`;

const FOOTER_HTML = `<footer class="rz-footer"><div class="container">
  <div class="rz-footer-grid">
    <div>
      <p class="rz-footer-title">Automobile &amp; ameublement</p>
      <ul>
        <li><a href="/vehicules-vente">Voitures à vendre</a></li>
        <li><a href="/vehicules-location">Location auto</a></li>
        <li><a href="/vendre-vehicule">Vendre ma voiture</a></li>
        <li><a href="/ameublement">Ameublement</a></li>
        <li><a href="/blog">Blog</a></li>
      </ul>
    </div>
    <div>
      <p class="rz-footer-title">Immobilier</p>
      <ul>
        <li><a href="/residences-meublees">Résidences meublées</a></li>
        <li><a href="/location-maisons">Location de maisons</a></li>
        <li><a href="/vente-immobiliere">Vente immobilière</a></li>
        <li><a href="/immobilier">Tout l'immobilier</a></li>
      </ul>
    </div>
    <div>
      <p class="rz-footer-title">Contact</p>
      <ul>
        <li>Angré Caféier 5, Cocody, Abidjan</li>
        <li>Lundi–samedi 8h–20h, dimanche WhatsApp uniquement</li>
        <li><a href="${WA}" target="_blank" rel="noopener">WhatsApp +225 07 97 38 82 02</a></li>
        <li><a href="https://www.facebook.com/share/1GfHMNoQ2M/" target="_blank" rel="noopener">Facebook</a> · <a href="https://www.instagram.com/razakmultiservice" target="_blank" rel="noopener">Instagram</a></li>
      </ul>
    </div>
    <div>
      <p class="rz-footer-title">RAZAK Multi Service</p>
      <ul>
        <li><a href="/about">À propos</a></li>
        <li><a href="/directeur">Mot du directeur</a></li>
        <li><a href="/contact">Contact</a></li>
        <li><a href="/cgu">CGU</a></li>
        <li><a href="/confidentialite">Confidentialité</a></li>
        <li><a href="/mentions-legales">Mentions légales</a></li>
      </ul>
    </div>
  </div>
  <p class="rz-footer-copy">© RAZAK Multi Service — Abidjan, Côte d'Ivoire</p>
</div></footer>`;

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,400;0,500;0,600;1,400&family=Tenor+Sans&display=swap">`;
const CATALOGUE_CSS = `${FONTS}\n<link rel="stylesheet" href="/css/catalogue.css">`;

function applyShell(html) {
  let out = cutBlock(html, '<nav id="navbar"', 'nav', NAV_HTML);
  if (/<footer[\s>]/.test(out)) out = cutBlock(out, '<footer', 'footer', FOOTER_HTML);
  else out = out.replace(/(<script[^>]*src="\/?js\/main\.js")/, `${FOOTER_HTML}\n$1`);
  if (!out.includes('/css/catalogue.css')) out = out.replace(/<\/head>/, `${CATALOGUE_CSS}\n</head>`);
  return stripEmoji(out);
}

// Remplace l'élément <tag …>…</tag> qui commence à `startMarker`, en tenant
// compte des balises <tag> imbriquées.
function cutBlock(html, startMarker, tag, replacement) {
  const start = html.indexOf(startMarker);
  if (start === -1) return html;
  const rest = html.slice(start);
  let depth = 0;
  for (const m of rest.matchAll(new RegExp(`<${tag}[\\s>]|</${tag}>`, 'g'))) {
    depth += m[0].startsWith('</') ? -1 : 1;
    if (depth === 0) return html.slice(0, start) + replacement + rest.slice(m.index + m[0].length);
  }
  return html;
}

module.exports = { NAV_HTML, FOOTER_HTML, CATALOGUE_CSS, applyShell };
