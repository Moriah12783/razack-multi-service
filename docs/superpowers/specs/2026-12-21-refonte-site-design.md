# Refonte complète de razak-multiservices.com — design

Date : 2026-12-21 · Demandeur : Razak (via Steph) · Branche : `refonte-site`

## 1. Intention

Razak veut un site « très professionnel, beau et structuré », « la meilleure version possible ».
Il veut aussi séparer l'immobilier en pages distinctes : **Résidences meublées** et **Location de maisons**.
Steph a ajouté une troisième page, **Vente immobilière**, pour garder les 5 biens à vendre (de 45 à 180 M FCFA).

Le site est aujourd'hui une vitrine. Il doit devenir un **catalogue** : le visiteur trouve vite le bien ou le véhicule
qui lui convient, puis contacte Razak sur WhatsApp, qui reste le canal de conversion principal.

## 2. Objectifs, non-objectifs, anti-objectifs

**Objectifs**
- Une nouvelle identité visuelle « catalogue avec recherche » (direction **C**, choisie par Steph), appliquée à **tout** le site :
  accueil, pages de catégorie, fiches générées, pages institutionnelles, blog.
- Trois pages immobilières distinctes, alimentées par le champ `mode` déjà présent dans `data/immobilier.json` :
  - `court-sejour` → **Résidences meublées** (7 annonces aujourd'hui)
  - `location` → **Location de maisons** (5)
  - `vente` → **Vente immobilière** (5)
- Une recherche sur l'accueil : onglets par univers, puis quartier ou type, et budget max.
- Des filtres identiques sur chaque page de catégorie.
- Un menu à sous-menus : Automobile (Voitures à vendre · Location auto · Vendre ma voiture), Immobilier (les 3 pages),
  Ameublement, Blog, Contact, bouton WhatsApp.

**Non-objectifs**
- Changer d'outil (pas d'Astro, pas de CMS). Ce sera éventuellement rediscuté avec le futur SaaS de Razak.
- Paiement en ligne, comptes clients, réservation avec calendrier.
- Modifier le fonctionnement de l'admin (`admin.html`) ou de l'assistant Razaki, sauf l'adaptation nécessaire
  pour qu'ils reconnaissent les nouvelles pages.

**Anti-objectifs (= échec même si « ça marche »)**
- Perdre l'indexation Google : 63 pages indexées. Aucune URL existante ne doit tomber en 404.
- Inventer quoi que ce soit : prix, caractéristiques, avis, chiffres, horaires, photos de personnes.
- Casser la publication depuis l'admin : Razak doit pouvoir publier une annonce le jour même du passage en production.
- Un site lent sur mobile et en 3G/4G ivoirienne.

## 3. Contraintes

- Site statique sur Cloudflare Pages (`razack-multi-service`). Build `npm run build` → `dist`.
  Déploiement automatique depuis `main` sur GitHub.
- Le générateur `build.js` et `lib/` (CommonJS) produisent les fiches, les pages par groupe, le sitemap, le blog
  et `assistant-kb.txt`. Les tests passent par `node --test`.
- L'admin écrit les JSON dans `data/` via l'API GitHub Contents. Le schéma des données ne change pas,
  et `mode` reste le champ qui range un bien dans l'une des 3 pages.
- Les slugs des fiches dépendent du titre ou de marque+modèle+année : `lib/slugify.js` et son miroir `js/slug.js`.
- La sécurité du code (hooks du poste) interdit `innerHTML` et l'appel littéral `.exec(` dans les fichiers écrits.
  Le DOM se construit avec `createElement` et `textContent`.
- Identité actuelle : bleu nuit `#0A1F44`, or `#C9A84C`, Playfair Display (titres) et DM Sans (texte).
  On garde ces couleurs, dans la mise en page de la direction C.
- WhatsApp : +225 07 97 38 82 02. Horaires publiés : lundi–samedi 8h–20h, dimanche WhatsApp uniquement.
- Aucun passage en production sans GO écrit de Steph. Tout se vérifie sur l'aperçu Cloudflare de la branche.

## 4. Approches envisagées

1. **Refonte sur la base existante** (retenue par Steph, recommandée) : on garde le générateur, les données, l'admin
   et Razaki, et on remplace tout l'habillage (CSS, gabarits, pages). Risque faible, livraison rapide,
   référencement maîtrisé.
2. **Reconstruction en Astro** : code plus moderne, mais une reconstruction complète. Plus longue, avec un risque
   sur les URL et l'admin à revalider de bout en bout. Écartée pour l'instant.
3. **Constructeur de sites (WordPress, Wix)** : écarté. Razak perdrait son admin, Razaki et une partie de son référencement.

## 5. Ce qui est décidé

- **Direction visuelle C, « catalogue avec recherche »** (maquette `directions.html`, carte C) :
  bandeau bleu nuit en dégradé avec la question « Que cherchez-vous aujourd'hui ? », onglets d'univers,
  champ quartier ou type et budget, bouton Rechercher, puis la grille des dernières annonces (vraies annonces, vraies photos).
- **Accueil, dans l'ordre** : recherche → dernières annonces (tous univers, les plus récentes disponibles) →
  les 3 univers → Pourquoi RAZAK → Le mot du directeur (photo réelle `/images/directeur.jpg`) → zones → témoignages → FAQ → contact.
- **Immobilier en 3 pages**, plus `/immobilier`, qui devient une page d'aiguillage vers les 3.
- **Témoignages** : les 6 actuels (Koné A., Diabaté M., Touré B., Coulibaly F., Ouattara S., N'Guessan P.) sont
  **conservés pour l'instant**, sur décision de Steph, en attendant que Razak confirme qu'ils sont réels.
  Ils sont déplacés dans un fichier de données unique (`data/temoignages.json`) : les retirer ou les remplacer se fait
  en une modification. Si la liste est vide, la section disparaît, et le bouton « Laisser un témoignage » sur WhatsApp reste.
  ⚠️ Point ouvert, à retirer s'ils ne sont pas confirmés.

## 6. Mes choix (Claude), modifiables par Steph

- **URL des nouvelles pages** : `/residences-meublees`, `/location-maisons`, `/vente-immobiliere`.
  Les fiches gardent leur adresse actuelle `/immobilier/<slug>`, et les pages quartier `/immobilier/quartier/<q>` sont conservées.
  On n'a donc **aucune redirection à créer** pour l'existant, ce qui protège les 63 pages indexées.
  Le fil d'Ariane d'une fiche pointe vers la page de son `mode`.
- **Recherche et filtres côté navigateur**, sur les JSON publiés : aucun serveur, rapide, cohérent avec un site statique.
  Les pages de catégorie sont aussi **générées avec leurs annonces dans le HTML**, pour que Google les lise sans JavaScript.
  Les filtres ne font que masquer ou afficher des cartes.
- **Filtres par page** :
  - meublées, maisons, vente : quartier, budget max, chambres ;
  - voitures : type, carburant, boîte, budget ;
  - location auto : type, budget/jour ;
  - meubles : pièce, budget.
  L'état des filtres est gardé dans l'URL (`?quartier=…&max=…`) pour pouvoir partager un lien.
- **Recherche de l'accueil, 6 onglets** : Résidence meublée · Maison à louer · Achat maison · Voiture à vendre ·
  Location auto · Meubles. Chaque onglet a ses propres champs et sa propre échelle de budget :
  - immobilier : quartier + budget, par jour, par mois ou prix total selon le mode ;
  - voitures : type + budget total ;
  - location auto : type + budget par jour ;
  - meubles : pièce + budget.
  « Rechercher » renvoie vers la page de catégorie avec les filtres dans l'URL (`/residences-meublees?quartier=…&max=…`).
  Les tranches de budget sont calculées à partir des prix réels présents dans les données, jamais fixées en dur.
- **Quartiers** : les variantes de saisie (« Angré », « ANGRE CNPS »…) sont regroupées pour le filtre par une
  normalisation (casse, accents). Les URL `/immobilier/quartier/<q>` existantes ne changent pas.
- **« Dernières annonces » à l'accueil** : aucune donnée n'a de date. On prend donc un quota par univers, en triant par
  `id` décroissant parmi les annonces disponibles et en préférant celles qui ont une photo :
  2 véhicules à vendre, 1 location auto, 2 biens immobiliers, 1 meuble, soit 6 cartes.
  Sinon les 56 voitures écraseraient le reste.
- **Photos légères** : au build, on génère des vignettes WebP d'environ 600 px pour les cartes, avec la dépendance
  `sharp`, côté build seulement. Les fiches gardent les photos d'origine. En cas d'échec de `sharp`, le build continue
  avec les photos d'origine et affiche un avertissement visible dans les logs.
  À mesurer : la durée du build Cloudflare avec environ 644 images.
- **Annonces vendues ou indisponibles** : elles restent visibles avec un badge, placées après les disponibles,
  comme aujourd'hui pour les véhicules.
- **Prix** : affichage existant (`fmtPrice`), avec l'unité de l'annonce (`/jour`, `/mois`…).
  « Prix sur demande » si le prix est absent.
- **Pages institutionnelles** (À propos, Directeur, Contact, CGU, Confidentialité, Mentions légales, Vendre ma voiture,
  404, Merci) : même gabarit, même menu et même pied de page. Leur contenu textuel est conservé tel quel,
  seule la mise en forme change.
- **Accessibilité et performance** : contraste AA, navigation au clavier dans les menus, images en `loading="lazy"`
  avec dimensions fixées, aucune bibliothèque JavaScript ajoutée.
- **Razaki** : la base de connaissances (`lib/kb.js`) doit nommer les 3 pages immobilières et leurs liens.
- **Sitemap** : il ajoute les 3 nouvelles pages et garde toutes les URL existantes.

## 7. Ce qui reste au constructeur

- Organisation exacte du CSS (refonte de `css/style.css` + `responsive.css` ou nouveau fichier) et des gabarits dans `lib/render/`.
- Si les pages de catégorie écrites à la main (`immobilier.html`, `vehicules-*.html`, `ameublement.html`) deviennent
  des pages générées, ou si elles gardent leur rendu côté navigateur avec un contenu pré-rendu.
  Contrainte : contenu lisible sans JS.
- Détail du composant de recherche, du menu mobile et des cartes d'annonces.
- Tests à ajouter : chaque `mode` → la bonne page, aucune URL existante perdue (comparer le sitemap avant/après),
  section témoignages masquée si la liste est vide.

## 8. Vérification et mise en ligne

1. Tests `node --test` verts. Build local OK. Comparaison des URL du sitemap avant/après : aucune disparition.
2. Push de la branche, puis aperçu Cloudflare : contrôle visuel sur mobile et bureau, en-têtes et JSON-LD vérifiés
   en HTTP brut. **Pas de test de publication depuis l'admin sur l'aperçu** : l'admin écrit toujours sur `main`, donc
   en production. On vérifie plutôt qu'un JSON modifié à la main sur la branche apparaît à la bonne place après le build.
3. Razak publie sur `main` pendant le chantier. Avant la fusion, on intègre `main` dans la branche pour récupérer ses
   annonces, puis on reconstruit et on revérifie l'aperçu.
4. Présentation à Steph, puis **GO écrit**, puis fusion dans `main` et vérification en production. Le premier vrai test
   de l'admin se fait juste après la mise en ligne : une annonce existante modifiée par Razak doit apparaître.
5. Points à faire confirmer par Razak : témoignages réels ou non.
