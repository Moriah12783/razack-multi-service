# Refonte razak-multiservices.com — plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** passer le site au style « catalogue avec recherche » sur toutes les pages, et découper l'immobilier en 3 pages (Résidences meublées, Location de maisons, Vente immobilière).

**Architecture :** le générateur `build.js` produit désormais aussi l'accueil, les 6 pages de catalogue et la page d'aiguillage `/immobilier`. Les annonces y sont écrites directement dans le HTML ; les filtres côté navigateur ne font que masquer ou afficher des cartes. Les pages institutionnelles restent des fichiers HTML écrits à la main, mais le build remplace leur menu et leur pied de page par ceux du gabarit commun. Les vignettes WebP sont produites au build avec `sharp`.

**Tech Stack :** Node ≥18 (CommonJS), `marked`, `sharp` (nouvelle dépendance, build uniquement), tests `node:test`, HTML/CSS/JS sans framework, Cloudflare Pages.

**Spec :** `docs/superpowers/specs/2026-12-21-refonte-site-design.md`

## Global Constraints

- Branche `refonte-site` uniquement. Ne jamais pousser ni fusionner sur `main` : la production ne se fait que sur GO écrit de Steph.
- Aucune URL existante ne disparaît. Les fiches gardent `/<urlBase>/<slug>`, et les pages `/voitures/*`, `/location/*`, `/immobilier/quartier/*`, `/ameublement/piece/*` et `/blog/*` restent identiques.
- Nouvelles URL : `/residences-meublees` (mode `court-sejour`), `/location-maisons` (mode `location`), `/vente-immobiliere` (mode `vente`). `/immobilier` devient une page d'aiguillage.
- Schéma des JSON de `data/` inchangé. Aucune modification de `admin.html` ni de `functions/`.
- Aucun contenu inventé : prix, caractéristiques, avis, chiffres ou horaires. Les textes existants des pages sont repris mot pour mot.
- Pas de `innerHTML` ni d'appel littéral `.exec(` dans le code écrit. Le DOM côté navigateur se construit avec `createElement` et `textContent`.
- Couleurs `--navy #0A1F44`, `--gold #C9A84C`. Polices Playfair Display (titres) et DM Sans (texte).
- WhatsApp `https://wa.me/2250797388202`, affiché « +225 07 97 38 82 02 ».
- Aucune bibliothèque JavaScript côté navigateur. Les images ont `loading="lazy"` (sauf la première d'une fiche), avec `width` et `height`.
- Chaque commit se termine par `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Annonce sans photo** (7 biens immobiliers sur 15) : la carte affiche un emplacement « Photo à venir », jamais une image cassée. Test en tâche 3.
2. **Prix absent ou nul** : la carte affiche « Prix sur demande », et cette annonce ne disparaît pas quand on filtre par budget max. Tests en tâches 1 et 4.
3. **Catégorie vide** (par exemple Razak passe toutes les meublées en indisponible, ou aucune annonce en mode `vente`) : la page existe quand même, avec le message « Aucune annonce pour le moment » et le bouton WhatsApp. Pas de build cassé. Test en tâche 4.
4. **Paramètres d'URL farfelus** (`?max=abc`, quartier inconnu) : ils sont ignorés et toutes les cartes restent visibles. Test en tâche 4.
5. **`sharp` absent ou en échec sur Cloudflare** : le build se termine avec les photos d'origine et un avertissement `[thumbs]` dans les logs. Test en tâche 2.

---

### Task 1 : Logique catalogue (pages, sélection, budgets)

**Files :**
- Create : `lib/pages.js`, `lib/latest.js`, `lib/ranges.js`
- Test : `test/pages.test.js`, `test/latest.test.js`, `test/ranges.test.js`

**Interfaces :**
- Produces :
  - `PAGES` : objet indexé par clé de page `'vehicules-vente' | 'vehicules-location' | 'residences-meublees' | 'location-maisons' | 'vente-immobiliere' | 'ameublement'`. Chaque entrée vaut `{ key, url, category, filter(item) -> bool, label, h1, title, description, priceField, priceUnitLabel, filters: string[] }`.
    - `category` est une clé de `CATEGORIES`.
    - `priceField` vaut `'price' | 'priceDay' | 'prix'`.
    - `filters` est un sous-ensemble de `['quartier','chambres','type','fuel','transmission','room','max']`.
  - `pageForItem(item) -> pageKey`
  - `pickLatest(byCategory: {vente, location, immobilier, ameublement}) -> item[]`
  - `budgetSteps(prices: number[]) -> number[]`

- [ ] **Step 1 : écrire les tests qui échouent**

```js
// test/pages.test.js
test('les 3 pages immobilières découpent par mode', () => {
  const b = m => ({ category: 'immobilier', mode: m });
  assert.strictEqual(pageForItem(b('court-sejour')), 'residences-meublees');
  assert.strictEqual(pageForItem(b('location')), 'location-maisons');
  assert.strictEqual(pageForItem(b('vente')), 'vente-immobiliere');
  assert.strictEqual(pageForItem({ category: 'vente' }), 'vehicules-vente');
  assert.strictEqual(PAGES['residences-meublees'].url, '/residences-meublees');
  assert.deepStrictEqual(PAGES['residences-meublees'].filters, ['quartier', 'chambres', 'max']);
});
test('un bien immobilier sans mode reconnu tombe en location-maisons', () => {
  assert.strictEqual(pageForItem({ category: 'immobilier', mode: '' }), 'location-maisons');
});

// test/latest.test.js
test('pickLatest : quotas 2 vente / 1 location / 2 immo / 1 meuble, id décroissant, dispo avec photo d\'abord', () => {
  // fabriquer 5 items par catégorie, ids 1..5, dont 1 'sold' et 1 sans photo
  const out = pickLatest(fixture);
  assert.deepStrictEqual(out.map(i => i.category), ['vente','vente','location','immobilier','immobilier','ameublement']);
  assert.ok(out.every(i => (i.status || i.statut) !== 'sold'));
  assert.strictEqual(out[0].id, 5); // plus grand id disponible avec photo
});
test('pickLatest : une catégorie trop courte ne bloque pas les autres', () => {
  assert.strictEqual(pickLatest({ vente: [], location: [], immobilier: [], ameublement: [] }).length, 0);
});

// test/ranges.test.js
test('budgetSteps renvoie 3 à 5 paliers croissants et arrondis, couvrant le max', () => {
  const s = budgetSteps([25000, 30000, 40000, 50000]);
  assert.ok(s.length >= 3 && s.length <= 5);
  assert.ok(s.every((v, i) => i === 0 || v > s[i - 1]));
  assert.ok(s[s.length - 1] >= 50000);
  assert.ok(s.every(v => /^[1-9]0*$|^[1-9]50*$|^[1-9][0-9]0+$/.test(String(v))));
});
test('budgetSteps ignore les prix nuls ou absents', () => {
  assert.deepStrictEqual(budgetSteps([null, 0, undefined]), []);
});
```

- [ ] **Step 2 : lancer les tests et vérifier qu'ils échouent**

Commande : `node --test test/pages.test.js test/latest.test.js test/ranges.test.js`
Attendu : FAIL, `Cannot find module '../lib/pages'`.

- [ ] **Step 3 : implémenter `lib/pages.js`, `lib/latest.js` et `lib/ranges.js`**

`PAGES` reprend `label`, `title` et `description` depuis les `<title>` et les meta description actuelles de `vehicules-vente.html`, `vehicules-location.html` et `ameublement.html`.

Textes des trois nouvelles pages :
- `residences-meublees` : h1 « Résidences meublées à Abidjan », title « Résidences meublées à Abidjan — Court séjour | RAZAK Multi Service ».
- `location-maisons` : h1 « Maisons et appartements à louer à Abidjan ».
- `vente-immobiliere` : h1 « Maisons et villas à vendre à Abidjan ».

`budgetSteps` découpe les prix aux quantiles 25/50/75/100 %, arrondit chaque palier à une valeur ronde supérieure (1, 2 ou 5 × 10ⁿ), puis supprime les doublons.

- [ ] **Step 4 : relancer les tests**

Commande : `node --test test/pages.test.js test/latest.test.js test/ranges.test.js`
Attendu : PASS.

- [ ] **Step 5 : commit**

`git add lib/pages.js lib/latest.js lib/ranges.js test/pages.test.js test/latest.test.js test/ranges.test.js && git commit -m "feat(catalogue): pages immobilières par mode, sélection accueil, paliers de budget"`

---

### Task 2 : Vignettes WebP au build

**Files :**
- Create : `lib/thumbs.js`, `test/thumbs.test.js`
- Modify : `package.json` (dépendance `sharp`), `build.js` (`run` devient `async`, génération des vignettes avant le rendu)

**Interfaces :**
- Produces :
  - `makeThumbs(distDir: string, photoPaths: string[], { sharpImpl? }) -> Promise<Map<string,string>>` : associe chaque chemin d'origine `/images/annonces/x.jpg` à `/images/thumbs/x.webp`. Un chemin en échec n'est pas ajouté.
  - `thumbFor(map, path) -> string` : renvoie la vignette si elle existe, sinon le chemin d'origine.

- [ ] **Step 1 : tests qui échouent**
  - `makeThumbs crée un .webp de 600 px de large maximum` : PNG 1200×800 généré par sharp dans un dossier temporaire. On vérifie que le fichier existe et que `metadata().width === 600`.
  - `makeThumbs sans sharp renvoie une Map vide et écrit un avertissement [thumbs]` : `sharpImpl` qui lève une erreur, et capture de `console.warn`.
  - `thumbFor retombe sur l'original`.
- [ ] **Step 2 :** `node --test test/thumbs.test.js` → FAIL (module absent).
- [ ] **Step 3 :** `npm install sharp`, puis implémenter `makeThumbs`.
  - Charger sharp avec `require('sharp')` dans un `try` ; en cas d'échec, `console.warn('[thumbs] sharp indisponible — photos d\'origine utilisées')`.
  - Paramètres : `resize({ width: 600, withoutEnlargement: true })`, `webp({ quality: 72 })`, au plus 8 images traitées en parallèle.
  - Dans `build.js`, réunir toutes les `photos[0]` des 4 catégories, appeler `makeThumbs(DIST, …)` après `copyStatic`, puis transmettre la Map aux rendus des tâches suivantes.
  - Afficher la durée : `console.log('[thumbs] N vignettes en Xs')`.
- [ ] **Step 4 :** `node --test` → toute la suite PASS. Puis `npm run build` : `dist/images/thumbs/` contient des `.webp`, et la ligne `[thumbs]` s'affiche.
- [ ] **Step 5 : commit** `feat(build): vignettes WebP 600px pour les cartes (sharp, repli sur l'original)`

---

### Task 3 : Gabarit commun, design system et carte d'annonce

**Files :**
- Create : `lib/render/shell.js`, `lib/render/card.js`, `css/catalogue.css`, `test/shell.test.js`, `test/card.test.js`
- Modify :
  - `lib/render/layout.js` : NAV et FOOTER viennent de `shell.js`, et `catalogue.css` est ajouté.
  - `css/style.css` : mêmes noms de classes, restylés selon la direction C.
  - `css/responsive.css`.
  - `js/main.js` : sous-menus et menu mobile.
  - `build.js` : `applyShell` sur chaque `dist/*.html` copié, sauf `admin.html` et `og-card.html`.
  - `lib/render/landing.js` : la fonction `card` locale est remplacée par `renderCard`.

**Interfaces :**
- Produces :
  - `NAV_HTML`, `FOOTER_HTML` (chaînes).
  - `applyShell(html) -> html` : remplace le bloc `<nav id="navbar">…</nav>` et le premier `<footer…>…</footer>`, ou insère le pied de page avant `<script src="/js/main.js">` s'il n'y en a pas. Lie aussi `catalogue.css` s'il est absent.
  - `renderCard(item, thumbs: Map) -> string` : `<a class="rz-card" href=… data-quartier data-prix data-chambres data-type data-fuel data-transmission data-room data-mode>`.
    - Les valeurs `data-*` passent par `slugify`. `data-prix` est le nombre brut, ou vide.
    - La carte contient : photo (vignette) ou bloc `.rz-card-noimg` « Photo à venir », badge « Vendu » ou « Indisponible » si `status`/`statut === 'sold'`, titre `CATEGORIES[cat].h1(item)`, prix `fmtPrice` + unité, et sous-ligne (quartier, ou année · km).

- [ ] **Step 1 : tests qui échouent**
  - `NAV_HTML contient les sous-menus` : présence de `href="/residences-meublees"`, `/location-maisons`, `/vente-immobiliere`, `/vehicules-vente`, `/vehicules-location`, `/vendre-vehicule`, `/ameublement`, `/blog`, `/contact` et `wa.me/2250797388202`. Les boutons de sous-menu ont `aria-expanded="false"`.
  - `applyShell remplace le menu d'une page statique et ajoute le pied de page manquant` : sur un extrait de `merci.html`, il y a exactement un `<nav id="navbar">`, il contient `/residences-meublees`, et il y a exactement un `<footer`.
  - `applyShell ne touche pas au <main>` : le texte d'un `<h1>` témoin est conservé.
  - `renderCard sans photo affiche « Photo à venir »`, `renderCard sans prix affiche « Prix sur demande » et data-prix=""`, `renderCard vendu → badge`, `renderCard utilise la vignette quand elle existe`.
- [ ] **Step 2 :** `node --test test/shell.test.js test/card.test.js` → FAIL.
- [ ] **Step 3 :** implémenter.
  - **Menu** (desktop) : logo, puis Automobile ▾ (Voitures à vendre, Location auto, Vendre ma voiture), Immobilier ▾ (Résidences meublées, Location de maisons, Vente immobilière, Tout l'immobilier → `/immobilier`), Ameublement, Blog, Contact, et bouton or « WhatsApp ».
  - **Menu mobile** : panneau plein écran avec accordéons.
  - **Pied de page** : 4 colonnes. Univers (liens) · Immobilier (3 pages) · Contact (adresse « Angré Caféier 5, Cocody, Abidjan », horaires « Lundi–samedi 8h–20h · Dimanche WhatsApp uniquement », WhatsApp) · Légal (CGU, Confidentialité, Mentions légales). Puis la ligne ©. Le bloc Contact reprend exactement le texte de `lib/kb.js` et de `contact.html`.
  - **CSS** : jetons conservés. Le bandeau de pages devient le dégradé `linear-gradient(135deg,#0A1F44,#1a3a6e)`. Cartes `.rz-card` en grille `repeat(auto-fill,minmax(260px,1fr))`, photo en 4:3 avec `object-fit:cover`.
  - **`main.js`** : ouverture et fermeture des sous-menus (clic, Échap, clic à l'extérieur), sans `innerHTML`.
- [ ] **Step 4 :** `node --test` → PASS. Puis `npm run build` et `npx serve dist -l 3000`. Contrôle visuel de `/about` et `/merci` dans le navigateur intégré : nouveau menu, sous-menus fonctionnels, pied de page, aucune erreur console.
- [ ] **Step 5 : commit** `feat(design): gabarit commun (menu à sous-menus, pied de page), carte d'annonce, styles catalogue`

---

### Task 4 : Pages de catalogue avec filtres, et aiguillage `/immobilier`

**Files :**
- Create :
  - `lib/render/catalogue.js`, `js/filter-core.js`, `js/catalogue.js`.
  - `content/pages/vehicules-vente.html`, `vehicules-location.html`, `ameublement.html`, `immobilier.html` (blocs d'intro et FAQ repris mot pour mot des pages actuelles).
  - `test/catalogue.test.js`, `test/filter-core.test.js`.
- Modify : `build.js` (rendu des 6 pages et du hub, URL ajoutées au sitemap), `lib/render/detail.js` (fil d'Ariane vers `PAGES[pageForItem(item)]`, articles similaires via `renderCard`).
- Delete (`git rm`) : `vehicules-vente.html`, `vehicules-location.html`, `immobilier.html`, `ameublement.html` à la racine, une fois leurs textes déplacés.

**Interfaces :**
- Consumes : `PAGES`, `pageForItem`, `budgetSteps` (tâche 1) ; `thumbFor` (tâche 2) ; `renderCard`, `renderPage` (tâche 3).
- Produces :
  - `renderCatalogue(pageKey, items, thumbs) -> html`.
  - `renderImmoHub(byPage: {pageKey: items[]}, thumbs) -> html`.
  - `js/filter-core.js` (script global, même modèle que `js/slug.js`) :
    - `parseCriteria(search: string) -> {quartier?, chambres?, type?, fuel?, transmission?, room?, max?}` : les valeurs invalides sont retirées.
    - `cardMatches(dataset, criteria) -> bool`.

- [ ] **Step 1 : tests qui échouent**
  - `filter-core` (chargé avec `vm`, comme `test/slug-browser.test.js`) :
    - `parseCriteria('?max=abc&quartier=') → {}` ;
    - `parseCriteria('?max=50000&quartier=Cocody') → {max:50000, quartier:'cocody'}` ;
    - `cardMatches({prix:''},{max:1000}) === true` (prix sur demande jamais masqué) ;
    - `cardMatches({prix:'60000'},{max:50000}) === false` ;
    - `cardMatches({chambres:'3'},{chambres:2}) === true` (« 2 chambres et plus »).
  - `renderCatalogue('residences-meublees', items)` :
    - ne contient que des cartes `data-mode="court-sejour"` ;
    - a `canonical` `https://www.razak-multiservices.com/residences-meublees` ;
    - affiche h1 « Résidences meublées à Abidjan » ;
    - propose dans le formulaire un `<select name="quartier">` avec les quartiers présents, et un `<select name="max">` alimenté par `budgetSteps`.
  - `renderCatalogue` avec 0 annonce contient « Aucune annonce pour le moment » et `wa.me/2250797388202`, sans lever d'erreur.
  - Les cartes disponibles passent avant les vendues.
  - `renderCatalogue('vehicules-vente')` contient le texte d'intro de `content/pages/vehicules-vente.html` et un JSON-LD `FAQPage` si la FAQ existe.
  - `renderImmoHub` contient 3 tuiles vers `/residences-meublees`, `/location-maisons` et `/vente-immobiliere`, avec le nombre d'annonces de chacune, et reprend la FAQ de `content/pages/immobilier.html`.
  - Fiche d'un bien `mode:'vente'` : son fil d'Ariane pointe vers `/vente-immobiliere`.
- [ ] **Step 2 :** `node --test test/catalogue.test.js test/filter-core.test.js` → FAIL.
- [ ] **Step 3 :** implémenter.
  - **Structure de la page** : bandeau dégradé avec h1 et compteur, puis barre de filtres (formulaire `GET` dont les champs viennent de `PAGES[k].filters`), puis grille de cartes, puis blocs intro et FAQ, puis bandeau d'appel WhatsApp.
  - **`js/catalogue.js`** : au chargement et à chaque changement, il lit `location.search`, pré-remplit le formulaire, masque les cartes (`hidden`) avec `cardMatches`, met à jour le compteur et l'URL (`history.replaceState`), et affiche « Aucune annonce ne correspond — réinitialiser » si tout est masqué.
  - **Textes** : extraire les sections intro, zones et FAQ des 4 pages supprimées vers `content/pages/*.html` sans changer un mot. Les nouvelles pages immobilières n'ont pas d'intro inventée : seulement h1, compteur et lien vers la FAQ immobilière du hub.
- [ ] **Step 4 :** `node --test` → PASS. Puis `npm run build`. Vérifier que `dist/residences-meublees.html`, `location-maisons.html`, `vente-immobiliere.html`, `immobilier.html`, `vehicules-vente.html`, `vehicules-location.html` et `ameublement.html` existent. Dans le navigateur intégré, `/residences-meublees?max=30000` masque les cartes au-dessus de 30 000.
- [ ] **Step 5 : commit** `feat(catalogue): 6 pages catalogue générées avec filtres, /immobilier en aiguillage, fiches reliées à leur page`

---

### Task 5 : Accueil généré (recherche, dernières annonces, témoignages)

**Files :**
- Create : `lib/render/home.js`, `js/home-search.js`, `content/pages/home.html` (sections reprises mot pour mot de `index.html` : pôles, pourquoi RAZAK, directeur, zones, FAQ, contact), `data/temoignages.json`, `test/home.test.js`.
- Modify : `build.js` (écrit `/index`).
- Delete : `index.html` à la racine (`git rm`), une fois son contenu déplacé. Le JSON-LD Organization/LocalBusiness de `<head>` et celui du bas de page passent dans `renderHome` via `headExtra`.

**Interfaces :**
- Consumes : `pickLatest`, `budgetSteps`, `PAGES`, `renderCard`, `renderPage`.
- Produces : `renderHome({ latest, testimonials, tabs }, thumbs) -> html`. `tabs` est un tableau `{ id, label, target: PAGES[k].url, field: 'quartier'|'type'|'room', options: string[], steps: number[] }` construit dans `build.js`, dans cet ordre : Résidence meublée · Maison à louer · Achat maison · Voiture à vendre · Location auto · Meubles.

- [ ] **Step 1 : tests qui échouent**
  - `renderHome` contient 6 onglets avec les libellés exacts ci-dessus.
  - Le formulaire de chaque onglet a `action` égal à l'URL de sa page.
  - Les options de budget sont celles de `steps`.
  - `latest` donne 6 `rz-card`.
  - Avec `testimonials: []`, la section `id="temoignages"` est absente, mais le lien « Laisser un témoignage » (`wa.me/…t%C3%A9moignage`) reste.
  - Avec les 6 témoignages du fichier, on trouve « Koné A. » et « N'Guessan P. ».
  - La photo `/images/directeur.jpg` est présente.
  - On a `canonical` `https://www.razak-multiservices.com/`.
- [ ] **Step 2 :** `node --test test/home.test.js` → FAIL.
- [ ] **Step 3 :** implémenter.
  - Créer `data/temoignages.json` avec les 6 témoignages actuels de `index.html`, mot pour mot : `{ nom, texte, initiale, couleur }`, avec les couleurs d'avatar existantes.
  - `js/home-search.js` change d'onglet (boutons `role="tab"`, `aria-selected`) sans rechargement. Chaque onglet est un `<form method="get">`, donc la recherche marche aussi sans JavaScript.
  - Supprimer de l'accueil l'ancien chargement des véhicules à la une, puisque « Dernières annonces » le remplace.
- [ ] **Step 4 :** `node --test` → PASS. Puis `npm run build`. Dans le navigateur intégré, à 375 px puis 1280 px :
  - l'onglet « Location auto » + budget → arrivée sur `/vehicules-location?max=…` filtré ;
  - aucune erreur console ;
  - le widget Razaki s'ouvre.
- [ ] **Step 5 : commit** `feat(accueil): accueil catalogue (recherche 6 onglets, dernières annonces, témoignages en données)`

---

### Task 6 : Razaki, sitemap, aperçu local, contrôle de non-régression des URL

**Files :**
- Modify : `lib/kb.js` (section « PAGES DU SITE » qui liste les 3 pages immobilières et leurs URL complètes), `test/kb.test.js`, `.claude/launch.json` (config `razak` : `npx serve -l 3000 dist`), `README.md` (nouvelles pages, `data/temoignages.json`, aperçu = `dist`).
- Create : `scripts/compare-urls.js`, qui prend 2 `sitemap.xml` et affiche les URL disparues.
- Modify : `lib/copy-static.js`. Ajouter `'scripts'` et `'.superpowers'` à `EXCLUDES`, et compléter `test/copy-static.test.js` pour vérifier que ces deux dossiers ne sont pas copiés dans `dist`.

- [ ] **Step 1 : test qui échoue** : `buildKb(...)` contient `https://www.razak-multiservices.com/residences-meublees`, `/location-maisons` et `/vente-immobiliere`.
- [ ] **Step 2 :** `node --test test/kb.test.js` → FAIL.
- [ ] **Step 3 :** implémenter la section de la base de connaissances, la config d'aperçu, le README et `compare-urls.js`.
- [ ] **Step 4 : non-régression des URL**

Commandes :
```bash
git fetch origin && git worktree add ../razak-main origin/main && (cd ../razak-main && npm ci && npm run build)
npm run build && node scripts/compare-urls.js ../razak-main/dist/sitemap.xml dist/sitemap.xml
git worktree remove ../razak-main
```
Attendu : `0 URL disparue`. Toute URL disparue doit s'expliquer par une annonce supprimée entre-temps dans les données de `main`. Sinon, corriger avant de continuer.

- [ ] **Step 5 :** `node --test` → toute la suite PASS. Commit `chore: Razaki connaît les 3 pages immobilières, aperçu local sur dist, contrôle des URL`.

---

### Task 7 : Aperçu Cloudflare et présentation à Steph

- [ ] **Step 1 : récupérer les annonces de Razak** : `git fetch && git merge origin/main` sur `refonte-site` (les conflits ne peuvent venir que de `data/*.json`, résolus au profit de `origin/main`). Puis `node --test` et `npm run build`.
- [ ] **Step 2 :** `git push -u origin refonte-site`, puis attendre l'aperçu `https://refonte-site.razack-multi-service.pages.dev` (HTTP 200).
- [ ] **Step 3 : vérifications en HTTP brut** (curl ou Invoke-WebRequest, jamais WebFetch).
  - `/`, `/residences-meublees`, `/location-maisons`, `/vente-immobiliere`, `/immobilier`, une fiche de chaque catégorie, `/voitures/<type>`, `/immobilier/quartier/<q>` et `/blog` → 200.
  - Le canonical de chacune pointe vers `https://www.razak-multiservices.com/...`.
  - Le JSON-LD est présent sur les fiches et sur l'accueil.
  - `/sitemap.xml` contient les 3 nouvelles URL.
  - Une vignette `/images/thumbs/*.webp` répond 200.
  - Le build Cloudflare affiche la ligne `[thumbs]` et sa durée.
- [ ] **Step 4 : contrôle visuel** dans le navigateur intégré, à 375 px et 1280 px : accueil, une page catalogue filtrée, une fiche, `/contact`. Captures pour Steph.
- [ ] **Step 5 :** présenter à Steph le lien d'aperçu, les captures et la liste des points à faire confirmer par Razak (témoignages). **S'arrêter là.** La fusion dans `main` attend le GO écrit de Steph (voir superpowers:finishing-a-development-branch).
