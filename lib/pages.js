// Pages de catalogue du site : une entrée par page listant des annonces.
// L'immobilier est découpé en 3 pages selon le champ `mode` saisi dans l'admin.
const IMMO_PAGE_BY_MODE = {
  'court-sejour': 'residences-meublees',
  location: 'location-maisons',
  vente: 'vente-immobiliere'
};

const immo = mode => it => it.category === 'immobilier' && pageForItem(it) === IMMO_PAGE_BY_MODE[mode];

const PAGES = {
  'vehicules-vente': {
    key: 'vehicules-vente', url: '/vehicules-vente', category: 'vente',
    filter: it => it.category === 'vente',
    label: 'Voitures à vendre', h1: 'Véhicules à vendre',
    title: "Voitures à vendre à Abidjan — Catalogue RAZAK Multi Service | Côte d'Ivoire",
    description: 'Achetez votre voiture à Abidjan chez RAZAK Multi Service. SUV, berlines, 4x4, pick-ups disponibles — prix transparents, accompagnement complet. Contactez-nous sur WhatsApp.',
    priceField: 'price', priceUnitLabel: '', filters: ['marque', 'type', 'fuel', 'transmission', 'max']
  },
  'vehicules-location': {
    key: 'vehicules-location', url: '/vehicules-location', category: 'location',
    filter: it => it.category === 'location',
    label: 'Location auto', h1: 'Location de véhicules',
    title: 'Location de voiture à Abidjan avec/sans chauffeur — RAZAK Multi Service',
    description: 'Louez une voiture à Abidjan avec ou sans chauffeur. Tarifs dès 25 000 FCFA/jour. Réservation rapide sur WhatsApp, disponibilité immédiate — RAZAK Multi Service.',
    priceField: 'priceDay', priceUnitLabel: '/jour', filters: ['marque', 'type', 'formule', 'max']
  },
  'residences-meublees': {
    key: 'residences-meublees', url: '/residences-meublees', category: 'immobilier',
    filter: immo('court-sejour'),
    label: 'Résidences meublées', h1: 'Résidences meublées à Abidjan',
    title: 'Résidences meublées à Abidjan — Court séjour | RAZAK Multi Service',
    description: 'Résidences, studios et appartements meublés en court séjour à Abidjan. Photos, prix et réservation sur WhatsApp avec RAZAK Multi Service.',
    priceField: 'prix', priceUnitLabel: '', filters: ['quartier', 'chambres', 'max']
  },
  'location-maisons': {
    key: 'location-maisons', url: '/location-maisons', category: 'immobilier',
    filter: immo('location'),
    label: 'Location de maisons', h1: 'Maisons et appartements à louer à Abidjan',
    title: 'Maisons et appartements à louer à Abidjan | RAZAK Multi Service',
    description: 'Maisons, villas et appartements à louer au mois à Abidjan. Photos, loyers et visite sur WhatsApp avec RAZAK Multi Service.',
    priceField: 'prix', priceUnitLabel: '', filters: ['quartier', 'chambres', 'max']
  },
  'vente-immobiliere': {
    key: 'vente-immobiliere', url: '/vente-immobiliere', category: 'immobilier',
    filter: immo('vente'),
    label: 'Vente immobilière', h1: 'Maisons et villas à vendre à Abidjan',
    title: 'Maisons et villas à vendre à Abidjan | RAZAK Multi Service',
    description: 'Maisons, villas et appartements à vendre à Abidjan. Photos, prix et visite sur WhatsApp avec RAZAK Multi Service.',
    priceField: 'prix', priceUnitLabel: '', filters: ['quartier', 'chambres', 'max']
  },
  ameublement: {
    key: 'ameublement', url: '/ameublement', category: 'ameublement',
    filter: it => it.category === 'ameublement',
    label: 'Ameublement', h1: 'Équipez votre espace avec style',
    title: 'Meubles & Ameublement à Abidjan — Livraison et installation incluses | RAZAK Multi Service',
    description: 'Achetez vos meubles à Abidjan chez RAZAK Multi Service. Salon, chambre, bureau, salle à manger — packs complets avec livraison et installation incluses. Devis gratuit sur WhatsApp.',
    priceField: 'prix', priceUnitLabel: '', filters: ['room', 'max']
  }
};

function pageForItem(item) {
  if (item.category === 'vente') return 'vehicules-vente';
  if (item.category === 'location') return 'vehicules-location';
  if (item.category === 'ameublement') return 'ameublement';
  return IMMO_PAGE_BY_MODE[item.mode] || 'location-maisons';
}

module.exports = { PAGES, pageForItem, IMMO_PAGE_BY_MODE };
