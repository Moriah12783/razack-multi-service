// Mise en forme du texte affiché. Ne modifie jamais les données : les titres
// saisis en majuscules dans l'admin sont seulement présentés proprement.
const { MARQUES } = require('../lists');

const BRANDS = new Map(MARQUES.flatMap(m => m.label.split(/[\s-]/)).map(w => [w.toLowerCase(), w]));
const TYPOS = { suziki: 'Suzuki', tablae: 'table' };
const ACRONYMS = new Set(['tv', 'cnps', 'l', 'usa', 'vip']);
const SMALL = new Set(['a', 'à', 'en', 'de', 'du', 'des', 'et', 'la', 'le', 'les', 'avec', 'sans', 'pour']);
const ACCENTS = {
  residence: 'résidence', residences: 'résidences', meuble: 'meuble', meublee: 'meublée', gaziniere: 'gazinière',
  canape: 'canapé', elegance: 'élégance', modernite: 'modernité', television: 'télévision', vetements: 'vêtements',
  superpose: 'superposé', accompagnee: 'accompagnée', pieces: 'pièces', importee: 'importée', importe: 'importé',
  annee: 'année', hotel: 'hôtel', a: 'à', angre: 'angré', cafeier: 'caféier'
};

const PROPER = new Set(['france', 'aurevoir', 'cocody', 'riviera', 'abidjan', 'bassam', 'bingerville', 'marcory', 'yopougon', 'angre', 'palmeraie', 'faya']);

const isCaps = w => /[A-ZÀ-Þ]/.test(w) && !/[a-zß-ÿ]/.test(w);
const cap = w => w.charAt(0).toUpperCase() + w.slice(1);

// mode 'nom' : Chaque Mot (voitures, lieux) ; mode 'phrase' : minuscules.
function word(w, mode) {
  const low = w.toLowerCase();
  if (TYPOS[low]) return mode === 'nom' ? cap(TYPOS[low]) : TYPOS[low];
  if (!isCaps(w)) return w;
  if (mode === 'nom' && BRANDS.has(low)) return BRANDS.get(low);
  if (/\d/.test(w) || ACRONYMS.has(low)) return /^\d+er$/i.test(w) ? low : w;
  const soft = ACCENTS[low] || low;
  if (mode === 'phrase') return PROPER.has(low) ? cap(soft) : soft;
  if (SMALL.has(low) && low !== 'le') return soft;
  return w.length <= 3 ? w : cap(soft);
}

function niceTitle(text, kind) {
  const mode = kind === 'vente' || kind === 'location' || kind === 'lieu' ? 'nom' : 'phrase';
  const src = String(text == null ? '' : text).replace(/\b[a-zé]+_\d+\b/giu, ' ').replace(/\s+/g, ' ').trim();
  const out = src
    .replace(/[\p{L}\p{N}]+/gu, w => word(w, mode))
    .replace(/\b(\d{4}) \1\b/g, '$1');
  return cap(out);
}

const EMOJI = /(?:\p{RI}\p{RI}|(?![©®™])(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)(?:\u200D\p{Extended_Pictographic}\uFE0F?)*)\uFE0F?/gu;

// Retire les emojis décoratifs du HTML (hors <script> et <style>), ainsi que
// la flèche finale des liens.
function stripEmoji(html) {
  return String(html).split(/(<(?:script|style)\b[\s\S]*?<\/(?:script|style)>)/i).map((part, i) => i % 2 ? part
    : part
      .replace(new RegExp(`(>|^)\\s*${EMOJI.source}\\s*`, 'gu'), '$1')
      .replace(new RegExp(`\\s*${EMOJI.source}`, 'gu'), '')
      .replace(/\s*→\s*(?=<\/a>)/g, '')
  ).join('');
}

module.exports = { niceTitle, stripEmoji };
