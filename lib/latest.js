// Sélection des « Dernières annonces » de l'accueil. Les données n'ont pas de
// date : on prend un quota par univers, id décroissant, disponibles d'abord,
// avec photo d'abord (sinon les 56 voitures écraseraient le reste).
const QUOTAS = [['vente', 2], ['location', 1], ['immobilier', 2], ['ameublement', 1]];

const isSold = it => (it.status || it.statut) === 'sold';
const hasPhoto = it => Boolean((it.photos && it.photos[0]) || it.photo);

function pickLatest(byCategory) {
  const out = [];
  for (const [cat, n] of QUOTAS) {
    const pool = (byCategory[cat] || [])
      .filter(it => !isSold(it))
      .sort((a, b) => (hasPhoto(b) - hasPhoto(a)) || (Number(b.id) - Number(a.id)));
    out.push(...pool.slice(0, n));
  }
  return out;
}

module.exports = { pickLatest };
