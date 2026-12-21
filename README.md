# razack-multi-service
Site officiel de RAZACK MULTI SERVICE : automobile, immobilier et ameublement à Abidjan.

## Structure du site (refonte décembre 2026)

Le site est **généré** par `npm run build` (`node build.js`) dans `dist/`, qui est ce que Cloudflare Pages publie.

**Pages catalogue** (générées à partir de `data/*.json`, avec filtres) :

| Page | Adresse | Contenu |
|------|---------|---------|
| Résidences meublées | `/residences-meublees` | biens `immobilier.json` en mode `court-sejour` |
| Location de maisons | `/location-maisons` | biens en mode `location` |
| Vente immobilière | `/vente-immobiliere` | biens en mode `vente` |
| Tout l'immobilier | `/immobilier` | page d'aiguillage vers les 3 pages ci-dessus |
| Véhicules à vendre | `/vehicules-vente` | `vehicules-vente.json` |
| Location de véhicules | `/vehicules-location` | `vehicules-location.json` |
| Ameublement | `/ameublement` | `ameublement.json` |

L'accueil (`/`) est lui aussi généré : recherche à 6 onglets, 6 dernières annonces, témoignages.

**Où modifier quoi :**
- Annonces : comme avant, via `admin.html` (rien ne change pour l'admin). Le champ `mode` d'un bien décide de sa page.
- Textes fixes des pages (intro, FAQ, tarifs, formulaires) : `content/pages/<page>.html`.
- Témoignages : `data/temoignages.json`. Une liste vide (`[]`) masque la section ; le bouton « Laisser un témoignage » reste.
- Menu et pied de page communs : `lib/render/shell.js`. Styles : `css/catalogue.css`.

**Aperçu local :** `npm run build` puis `npx serve dist` (et non la racine du dépôt).

**Contrôle avant mise en ligne :** `node scripts/compare-urls.js <sitemap de main> dist/sitemap.xml` liste les adresses qui auraient disparu.
