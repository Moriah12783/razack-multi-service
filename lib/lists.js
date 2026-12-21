// Listes de référence des filtres : lieux du Grand Abidjan, marques et types
// de véhicules. Elles sont proposées en entier dans la recherche, même là où
// aucune annonce n'existe encore (Razak couvre tout le Grand Abidjan).
//
// Chaque entrée a des « clés » : des suites de mots (en slug) cherchées dans
// le texte saisi dans l'admin. « ANGRE CAFEIER 5 » contient la clé « angre »
// → lieu Angré, plus sa commune Cocody. Les fautes de saisie connues
// (« SUZIKI », « KAYI ») et les modèles saisis comme marque (« LAND CRUISER »)
// sont des clés de plus.
const { slugify } = require('./slugify');

const commune = (label, keys = []) => ({ value: slugify(label), label, group: "Communes d'Abidjan", keys: [slugify(label), ...keys] });
const ville = (label, keys = []) => ({ value: slugify(label), label, group: 'Grand Abidjan', keys: [slugify(label), ...keys] });
const quartier = (label, parent, keys = []) => ({
  value: slugify(label), label: `${label} (${parent})`, group: 'Quartiers', parent: slugify(parent), keys: [slugify(label), ...keys]
});

const ZONES = [
  commune('Abobo'), commune('Adjamé'), commune('Anyama'), commune('Attécoubé'), commune('Bingerville'),
  commune('Cocody'), commune('Koumassi'), commune('Marcory'), commune('Plateau'), commune('Port-Bouët'),
  commune('Songon'), commune('Treichville'), commune('Yopougon', ['yop']),
  ville('Grand-Bassam', ['bassam']), ville('Bonoua'), ville('Dabou'), ville('Jacqueville'),
  ville('Azaguié'), ville('Alépé'),
  quartier('Angré', 'Cocody'), quartier('Riviera', 'Cocody'), quartier('Palmeraie', 'Cocody'),
  quartier('Faya', 'Cocody'), quartier('Deux-Plateaux', 'Cocody', ['ii-plateaux', '2-plateaux']),
  quartier('Ambassades', 'Cocody'), quartier('Danga', 'Cocody'), quartier('Blockhaus', 'Cocody'),
  quartier("M'Pouto", 'Cocody', ['mpouto']), quartier('Akouédo', 'Cocody'), quartier('Attoban', 'Cocody'),
  quartier('Bonoumin', 'Cocody'), quartier('Saint-Jean', 'Cocody'), quartier('Golf', 'Cocody'),
  quartier('Zone 4', 'Marcory'), quartier('Biétry', 'Marcory'), quartier('Anoumabo', 'Marcory'),
  quartier('Niangon', 'Yopougon'), quartier('Sideci', 'Yopougon'), quartier('Selmer', 'Yopougon'),
  quartier('Toits Rouges', 'Yopougon'),
  quartier('Vridi', 'Port-Bouët'), quartier('Gonzagueville', 'Port-Bouët'), quartier('Adjouffou', 'Port-Bouët'),
  quartier('Williamsville', 'Adjamé')
];

const marque = (label, keys = []) => ({ value: slugify(label), label, keys: [slugify(label), ...keys] });

const MARQUES = [
  marque('Alfa Romeo'), marque('Audi'), marque('BAIC'), marque('Bestune', ['bestun']), marque('BMW'), marque('BYD'),
  marque('Cadillac'), marque('Changan'), marque('Chery'), marque('Chevrolet'), marque('Citroën'),
  marque('Dacia'), marque('Dodge'), marque('Dongfeng'), marque('Fiat'), marque('Ford'), marque('Foton'),
  marque('GAC'), marque('Geely'), marque('Great Wall'), marque('Haval'), marque('Honda'), marque('Hyundai'),
  marque('Infiniti'), marque('Isuzu'), marque('JAC'), marque('Jaguar'), marque('Jeep'), marque('Jetour'),
  marque('Kaiyi', ['kayi']), marque('Kia'), marque('Land Rover', ['range-rover']), marque('Lexus'),
  marque('Lincoln', ['navigator']), marque('Mahindra'), marque('Mazda'), marque('Mercedes-Benz', ['mercedes', 'benz']),
  marque('MG'), marque('Mitsubishi'), marque('Nissan'), marque('Opel'), marque('Peugeot'), marque('Porsche'),
  marque('Renault'), marque('Skoda'), marque('SsangYong'), marque('Subaru'), marque('Suzuki', ['suziki']),
  marque('Tata'), marque('Tesla'), marque('Toyota', ['land-cruiser', 'prado', 'hilux', 'corolla']),
  marque('Volkswagen', ['vw']), marque('Volvo')
];

const TYPES_AUTO = [
  marque('Berline', ['sedan']), marque('Citadine'), marque('SUV'), marque('4x4'),
  marque('Pick-up', ['pickup']), marque('Monospace'), marque('Minibus', ['bus']), marque('Break'),
  marque('Coupé'), marque('Cabriolet'), marque('Utilitaire', ['fourgon', 'van']), marque('Camion')
];

// Valeurs de la liste dont une clé apparaît dans le texte (mots entiers),
// plus la commune parente d'un quartier reconnu.
function tagsFor(text, list) {
  const hay = '-' + slugify(text || '') + '-';
  if (hay === '--') return [];
  const out = new Set();
  for (const e of list) {
    if (e.keys.some(k => hay.includes('-' + k + '-'))) {
      out.add(e.value);
      if (e.parent) out.add(e.parent);
    }
  }
  return [...out];
}

module.exports = { ZONES, MARQUES, TYPES_AUTO, tagsFor };
