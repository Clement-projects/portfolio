# Portfolio de Clément Schuler — Spécification

Version du 02/12/2026. Ce document décrit le site à construire. Il remplace la version du 30/11/2026, écrite avant le changement de structure du contenu (9 arrêts, 5 étapes, initiatives en cartes bonus).

**Ordre de priorité des sources** : en cas de désaccord, `content/*.json` (le contenu et son format) l'emporte sur ce document, qui l'emporte sur le prototype.

La référence visuelle et comportementale est le prototype `reference/prototype-v2.dc.html` (format « Design Component » de Claude : du HTML + une classe JS `Component` dont `renderVals()` calcule les styles). **On ne réutilise pas ce fichier tel quel** : on s'en sert pour retrouver les couleurs, les tailles, les animations et les règles de défilement (`onWheel`, `_stepBy`, `exitStage`, amortissement de `q`, méthodes `tile`/`tick` des clapets), puis on recode proprement. Le prototype contient un ancien contenu (17 billets, 6 étapes, 8 initiatives) : seul son comportement fait foi, pas ses textes ni ses nombres.

Le dossier `design-system/` est la source de vérité visuelle (tokens, composants CSS, vocabulaire).

## 1. Objectif

Un site-CV d'une seule page, mis en lien dans les candidatures de Clément. Cible : fondateurs et recruteurs de startups environnement à Aix-Marseille (rôles de stratégie, positionnement, bras droit de CEO). En moins de 30 secondes, le visiteur doit savoir qui est Clément, ce qu'il cherche, et sentir qu'il lance des choses lui-même.

## 2. Direction artistique : le voyage en train

- **Métaphore** : le parcours est un voyage. Chaque expérience est un **arrêt**, présenté comme un **billet de train**. Le voyage compte **9 arrêts** : 8 billets et le **Terminus Marseille** (billet marqué `terminus: true`). Les arrêts sont regroupés en **5 étapes** (définies dans `billets.json > etapes` : Formation, Arts et Métiers, Expériences pro, Voyage, Cap sur Marseille). Aucun de ces nombres n'est écrit en dur : tout se calcule à partir des données.
- **Panneau à clapets** (façon tableau des départs Solari, en version claire) : il affiche l'année et l'étape du billet en cours. Chaque caractère est un clapet coupé en deux qui bascule (moitié haute qui tombe, moitié basse qui se pose).
- **Initiatives à composter** : les initiatives ne sont pas des billets. Ce sont des **cartes bonus** (`billet.cartes_bonus[]`) cachées dans le billet déplié, plus les billets qui sont eux-mêmes une initiative (`initiative_billet: true`, aujourd'hui Happy Soil). Total aujourd'hui : 10 cartes + 1 billet = **11 initiatives**. Chaque initiative découverte est **compostée** (tampon « COMPOSTÉ ✦ année ») et fait avancer le compteur « ✦ X / N initiatives compostées ».
- **Gimmick discret** : un mini Rubik's cube de 15 px (9 cases) à côté du compteur. Ses cases se colorent au fil des initiatives compostées, proportionnellement (`round(X × 9 / N)` cases), et il est complet quand tout est trouvé. Rien de plus.
- **Ton** : vouvoiement, chaleureux, humour « timide 4 sur 5 ». Transparence : chaque billet dit ce que Clément a aimé et moins aimé, sans jamais critiquer un employeur ou un client.

### Couleurs (palette Terracotta)

Les valeurs exactes sont dans `design-system/tokens.json`. Rappel :

| Rôle | Valeur |
|---|---|
| Texte principal (`--ink`) | `#2A1D17` |
| Texte secondaire (`--muted`) | `#665650` |
| Libellés (`--label`) | `#76625A` |
| Accent terracotta (`--accent`) | `#A84B2A` |
| Fond doux (`--soft`) | `#F4ECE3` |
| Papier des billets (`--paper`) | `#FFFBF4` |
| Filets (`--line`) | `rgba(42,29,23,0.12)` |
| Ciel, plein jour | `linear-gradient(180deg,#E3ECEF 0%,#EFEDE8 42%,#F7F2EA 75%,#EEE0CF 100%)` |
| Ciel, aube | `linear-gradient(180deg,#F7D7C0 0%,#F6E3D3 38%,#F2EAE1 72%,#EAD6C2 100%)` |

**Règle d'or : la terracotta est réservée à l'essentiel.** Elle sert uniquement aux boutons d'action principaux (« Monter à bord », « Me contacter », un seul par écran), aux tampons, à la gare en cours dans le panneau, à l'étiquette « VOUS ÊTES ICI » et au repère « ✦ Initiative ». Tout le reste est neutre.

### Typographie (« Billet imprimé »)

- Titres : **IBM Plex Sans Condensed** 600.
- Texte : **IBM Plex Sans** 400/500, 16 px de base, interligne 1,55 à 1,7.
- Libellés, dates, chiffres : **IBM Plex Mono** 500, petites capitales espacées.
- Clapets du panneau : **JetBrains Mono** 700.
- Polices chargées depuis Google Fonts avec `display=swap`.

### Formes

- Arrondis modestes : 6, 10, 14 (billets), 16 et 20 px. Là où `corner-shape: squircle` est pris en charge, l'utiliser (amélioration progressive) avec des rayons un peu plus grands.
- Billets : papier crème, encoches de perforation en haut et en bas de la ligne qui sépare le corps du talon (masque CSS à deux `radial-gradient`), talon séparé par des pointillés, code-barres en `repeating-linear-gradient`.
- Verre (`backdrop-filter`) uniquement pour la barre de navigation, le panneau de la frise, les billets empilés et le sélecteur de trajet. Le billet en cours est opaque.

## 3. Structure de la page

1. **Barre de navigation** (verre) : nom, lien « Le voyage », bouton secondaire « CV PDF » (si `contact.cv_pdf`), bouton principal « Me contacter » (mailto). Les liens « Pause ludique » et « Bibliothèque » n'apparaissent que lorsque la section correspondante de `site.json > v2` est renseignée.
2. **Accueil** : salutation personnalisable (voir § 7), accroche (`accueil.accroche`, H1), ligne « qui / quoi / où » (`accueil.qui_quoi_ou`), invitation au voyage (`accueil.invitation`), bouton « Monter à bord », photo (`contact.photo`). Le bouton « Pause ludique · 1 min » n'apparaît que si `v2.quiz` est renseigné.
3. **Titre du voyage** : « Le voyage · faites défiler ↓ » et, à droite, le lien discret « Filtrer par thème ⌄ » qui déplie des étiquettes de filtre (fonction secondaire, à ne pas mettre en avant). La liste des thèmes est tirée des billets. Le sélecteur « Trajet complet / Trajet express » a été retiré le 03/12/2026 : le champ `trajet_express` du contenu n'est plus utilisé.
4. **Le voyage** : scène plein écran (voir § 4).
5. **Terminus Marseille** : carte sombre avec `site.json > terminus` (titre « Et maintenant, on en parle ? », texte), la carte bonus du billet terminus, puis les boutons « Me contacter » (mailto), « LinkedIn » et « CV PDF ». Un bouton dont la valeur est `null` est masqué. Sous les boutons, un formulaire **« Proposer un échange »** (nom, entreprise, e-mail, téléphone facultatif, message facultatif) : le visiteur laisse ses coordonnées pour être rappelé. Le numéro de Clément n'est jamais publié. La note `pourquoi_ce_site` est affichée discrètement sous la carte, suivie du pied de page (`pied_de_page`).
6. **Sections V2** (Pause ludique / quiz, Bibliothèque, En dehors du bureau) : non affichées tant que `site.json > v2.*` vaut `null`, mais la structure du code doit pouvoir les accueillir sans refonte.

## 4. Le voyage

C'est le cœur du site et la partie la plus délicate. Reproduire fidèlement le comportement du prototype.

- **Scène** : une section haute d'un écran (`100dvh`). À gauche, le **panneau de la frise** (≈ 230 px, verre, centré verticalement) : « DÉPARTS → MARSEILLE », l'année en 4 clapets, « ÉTAPE n/5 » et l'étape en **15 clapets**, la liste des 5 étapes (pastille terracotta sur l'étape en cours, pleines pour les étapes passées), le compteur d'initiatives compostées avec le mini cube. À droite, les **billets empilés**. Sur le bord droit : flèches ↑ ↓, réglette cliquable des arrêts (arrêts contenant une initiative teintés), compteur « 05/09 », lien « Aller au terminus → ».
- **Nom de l'étape sur les clapets** : en capitales, 15 caractères au plus (la longueur de « ARTS ET MÉTIERS », qui fixe le nombre de clapets). Si `etape.nom` dépasse 15 caractères, on utilise `etape.nom_panneau` (aujourd'hui « Cap Marseille » pour « Cap sur Marseille »). Le nom court est complété par des clapets vides.
- **Défilement naturel** (choix du 03/12/2026, à la place de « un geste, un billet ») : la page défile toujours normalement, à la molette, au pavé tactile, au doigt, à la barre de défilement ou au clavier ; rien n'est bloqué. Pendant la traversée de la scène, celle-ci reste épinglée à l'écran (`position: sticky`) et la position de défilement fait avancer les billets, comme sur les pages produit des meilleurs sites vitrines.
  - chaque billet occupe une « marche » de défilement d'environ 62 % de la hauteur d'écran (entre 340 et 640 px) ; la scène est donc haute d'un écran plus une marche par billet ;
  - sur chaque marche, un **palier** (40 % de la marche) garde le billet grand ouvert et lisible, le reste sert à la transition vers le suivant (courbe douce) ;
  - flèches ↑ ↓, réglette des arrêts, clic sur un billet empilé et tabulation vers un billet : la page défile en douceur jusqu'à ce billet ; clic sur le billet en cours : l'ouvrir ;
  - « Aller au terminus → » et la flèche ↓ au dernier billet descendent vers le terminus ; la flèche ↑ au premier billet remonte vers l'accueil.
- **Animation** : une position continue `q` suit la position voulue par le défilement avec un léger amortissement (`q += (cible − q) × 0,2` par image), ce qui lisse les molettes à crans. Toute la mise en page est calculée à partir de `q`. Avec `prefers-reduced-motion`, `q` suit le défilement sans amortissement et les clapets changent sans animation.
- **Empilement** : le billet en cours fait au moins la hauteur du panneau (environ 440 px) et occupe le centre. Les billets passés s'empilent au-dessus, les suivants en dessous. On n'en voit qu'une tranche de 11 px décalée, un peu plus petite à chaque rang (échelle −4 %), et ils s'effacent au-delà de 5 rangs. Les billets compacts n'affichent que l'arrêt, l'étape, le titre et l'année. Le contenu du billet en cours se déroule avec l'expansion, dans cet ordre de lecture (du plus structurant au plus détaillé) :
  1. « ARRÊT 08 · EXPÉRIENCES PRO » en petites capitales ;
  2. le **titre** (le rôle), puis le **`lieu`** juste dessous (où) ;
  3. l'**accroche**, sur trois lignes au plus ;
  4. les **chiffres clés** dans une bande à trois colonnes séparées par des filets, valeurs en grand ;
  5. une ligne d'action : à gauche, la pastille terracotta « ✦ n initiatives cachées » (ou « ✦ Initiative à découvrir » pour un billet-initiative), dont l'étoile scintille quand le billet passe devant et qui devient neutre « initiatives compostées » une fois tout trouvé ; à droite, le bouton « Ouvrir le billet → ».
  Les étiquettes de thème ne sont plus sur le billet (elles restent dans le billet déplié et dans le filtre).
- **Talon** : voiture = numéro de l'étape, place = numéro de l'arrêt sur deux chiffres (« Voiture 3 · place 05 »), année, code-barres.
- **Tampon sur le billet** : tant qu'un billet contient au moins une initiative non compostée (carte bonus ou billet-initiative), il porte le tampon en pointillés « À COMPOSTER ✦ ». Quand toutes ses initiatives sont compostées, il porte le tampon plein « COMPOSTÉ ✦ année ». Un billet sans initiative n'a pas de tampon.
- **Billet-initiative** (`initiative_billet: true`) : sa `bulle_initiative` s'affiche en aperçu sur le billet en cours, avec le repère « ✦ Initiative ».
- **Billet terminus** (`terminus: true`) : dernier billet de la pile, dans une variante « TERMINUS · MARSEILLE ». Il n'a ni accroche ni rubriques : il montre ses chiffres et l'aperçu de sa carte bonus. Ouvert, il donne un billet déplié réduit (chiffres, carte bonus, boutons de contact).
- **Panneau** : les clapets basculent vers l'année et l'étape du billet en cours (190 ms par clapet, cascade de 45 ms de gauche à droite, directement sur le bon caractère).
- **Consigne** : tant que le visiteur est sur le premier billet de la scène, une pastille « Faites défiler pour avancer d'un billet à l'autre » s'affiche en bas ; elle disparaît dès le deuxième billet.
- **Mobile** (< 760 px) : le panneau devient une barre fine en haut de la scène (année en clapets, étape, progression). Les billets prennent toute la largeur ; le talon passe sous le corps, sur une ligne (au-dessus dans le billet déplié).
- **Écran trop bas** (< 520 px de haut) ou **sans JavaScript** : les billets s'affichent en simple liste lisible.

## 5. Le billet déplié

S'ouvre au clic sur le billet en cours (fenêtre modale par-dessus la page, voile léger). Il a la forme d'un grand billet :

- **Bandeau** sombre en haut (reste visible au défilement) : « BILLET N° 05 · ALLER SIMPLE », « ÉTAPE 3/5 · EXPÉRIENCES PRO », bouton fermer.
- **Corps**, organisé du plus important au plus détaillé :
  - le `titre` en grand, avec dessous le `lieu` et la `periode` (« Kanbios · Paris… · 2025 – aujourd'hui ») ;
  - une rangée de champs : TRAJET (« 2023 → 2025 » tiré de `periode` ; si une seule année, départ = arrivée ; « aujourd'hui » s'affiche « Auj. »), CLASSE (« ✦ Initiative » pour un billet-initiative, sinon le premier thème), THÈMES (les autres) ;
  - s'il y a des cartes bonus, un raccourci terracotta « ✦ n initiatives cachées dans ce billet ⌄ » qui descend jusqu'aux cartes et les fait briller ;
  - l'`accroche` ;
  - **En chiffres** : un seul intitulé, puis les `chiffres` en grand, chacun souligné à gauche d'un filet ;
  - **la mission** : **Le contexte** (`contexte`) et **Ce que j'ai fait** (`action`) en lignes pleine largeur, intitulé à gauche et texte à droite (comme un CV) ;
  - **ce qui a marqué** : **Ce qui a été structurant** (`structurant`) et **Ce qui m'a différencié** (`differenciant`) en deux cases côte à côte ;
  - **le ressenti** : **Ce que j'ai aimé** (`aime`, repère +) et **Ce que j'ai moins aimé** (`moins_aime`, repère −) en deux cases côte à côte ;
  - **Ce que j'en retiens** (`retenu`) en citation, avec un filet à gauche ;
  - les **cartes bonus** du billet (voir ci-dessous) ;
  - le lien « Voir le projet en ligne » si `lien` est renseigné ;
  - mention en petits caractères « Billet valable pour un échange autour d'un café. Non remboursable, mais toujours échangeable. »
- **Talon** à droite, séparé par une perforation avec encoches : voiture, place, année, code-barres, tampon, boutons « Billet précédent » et « Billet suivant ».
- **Cartes bonus** : la section s'ouvre sur « ✦ n initiatives cachées » et une phrase d'explication (« Ouvrez une carte pour la composter et remplir le cube du panneau. »). Chaque carte apparaît fermée : fond terracotta très léger et bordure en pointillés, petit tampon rond en pointillés avec ✦ à gauche, puis « INITIATIVE À COMPOSTER », le `titre` et la `bulle`, et à droite un bouton terracotta « Découvrir ⌄ ». Pour donner envie de cliquer, sans gêner la lecture : à l'ouverture du billet, un reflet balaie une fois chaque carte encore à composter et l'étoile scintille deux fois ; au survol, la carte se soulève légèrement et le tampon pivote. Le visiteur l'ouvre (clic, Entrée ou Espace : c'est un élément `<details>`) pour lire son `texte` (une liste de paragraphes). Au compostage, le tampon s'imprime (encre pleine, avec une onde qui s'étend une fois), la marque devient « COMPOSTÉE · année », le bouton devient « Refermer » puis « Relire », et le compteur avance. Sur la carte sombre du terminus, la carte reprend les mêmes repères en crème, avec un bouton en contour pour laisser « Me contacter » en action principale. Avec `prefers-reduced-motion`, aucune de ces animations ne joue.
- **Billet-initiative** : il est composté dès l'ouverture du billet déplié.
- **Champs vides** : une rubrique ou un champ à `null` ne s'affiche pas, et ne laisse ni titre orphelin ni espace vide (par exemple `differenciant` de Happy Soil, ou tout le `detail` du terminus).
- **Fermeture** : bouton, clic en dehors, Échap. Le focus est piégé dans la fenêtre puis rendu au billet d'origine. La page derrière ne défile pas.

## 6. Contenu

Le contenu ne doit **jamais** être écrit en dur dans les composants. Il vient de deux fichiers fournis par Clément, dont le format fait foi :

- `content/billets.json` : les étapes et les 9 billets ;
- `content/site.json` : métadonnées, accueil, terminus, contact, pied de page, GoatCounter, et les sections V2.

Les fichiers joints (photo, CV) sont dans `assets/` et référencés depuis `site.json > contact`.

### `billets.json`

```json
{
  "version": "2026-12-02",
  "etapes": [{ "id": 5, "nom": "Cap sur Marseille", "nom_panneau": "Cap Marseille" }],
  "nb_initiatives": 11,
  "billets": [
    {
      "arret": 6,
      "id": "happy-soil",
      "titre": "Happy Soil, fondateur",
      "libelle_court": "Happy Soil",
      "annee": "2024",
      "periode": "2024",
      "lieu": "En parallèle d’EY",
      "etape": 3,
      "themes": ["Initiative", "Entrepreneuriat", "Climat & ESG"],
      "trajet_express": true,
      "initiative_billet": true,
      "terminus": false,
      "chiffres": [{ "valeur": "150+", "libelle": "ventes" }],
      "lien": null,
      "accroche": "…",
      "bulle_initiative": "Lancer une startup sans quitter son poste.",
      "detail": {
        "contexte": "…", "action": "…", "structurant": "…", "differenciant": null,
        "aime": "…", "moins_aime": "…", "retenu": "…"
      },
      "cartes_bonus": [{ "id": "…", "titre": "…", "bulle": "…", "texte": ["paragraphe 1", "paragraphe 2"] }]
    }
  ]
}
```

- `etapes[].nom_panneau` (facultatif) : nom court pour les clapets, utilisé quand `nom` dépasse 15 caractères.
- `nb_initiatives` est informatif : le site recalcule N (nombre de cartes bonus + nombre de billets `initiative_billet`). Si les deux diffèrent, le site affiche le nombre calculé et le build émet un avertissement.
- Tout champ à `null` (accroche, rubrique, lien, bulle…) ne s'affiche pas.

### `site.json`

- `meta.titre_page`, `meta.description` : `<title>`, description, Open Graph.
- `accueil` : `accroche`, `qui_quoi_ou`, `invitation`, `salutation_personnalisee` (avec `{entreprise}`), `salutation_defaut` (ou `null`).
- `terminus` : `titre`, `texte`, `pourquoi_ce_site`.
- `contact` : `email`, `linkedin`, `cv_pdf`, `photo` (chemins relatifs à la racine du dépôt, ou `null`), `formulaire` (adresse d'un service d'envoi comme Formspree ; si `null`, le formulaire ouvre la messagerie du visiteur avec le message prêt). Le CV publié est une **version sans numéro de téléphone** ; la version complète n'est remise qu'aux recruteurs.
- `pied_de_page`, `goatcounter` (code du compteur ou `null`).
- `v2` : `quiz`, `bibliotheque`, `en_dehors_du_bureau` (`null` tant que le contenu n'existe pas).

Si un champ attendu manque, le site affiche un repli propre (élément masqué) et le build le signale par un avertissement.

## 7. Détails fonctionnels

- **Salutation personnalisée** : `?pour=Enercoop` dans l'adresse affiche `salutation_personnalisee` avec `{entreprise}` remplacé (« Bonjour l'équipe Enercoop »). La valeur est nettoyée (lettres, chiffres, espaces, tirets, apostrophes, points et `&` seulement), limitée à 40 caractères et insérée comme texte (jamais comme HTML). Sans paramètre, on affiche `salutation_defaut`, ou rien si c'est `null`.
- **Filtres** : par thème, repliés par défaut.
- **Progression** : les initiatives compostées sont mémorisées dans `localStorage` (lecture et écriture dans un `try/catch` : le site fonctionne sans). Quand tout est trouvé, un petit message de félicitations s'affiche une fois.
- **Ciel** : le dégradé passe de l'aube (haut de page) au plein jour (fin du voyage), et un soleil flou monte doucement.
- **GoatCounter** : le compteur de visites ne s'active que si `site.json > goatcounter` est renseigné.

## 8. Qualité

- **Accessibilité** : contrastes AA, focus visible partout, tout est utilisable au clavier, rôles et libellés ARIA corrects, fenêtre modale conforme. Les tampons sont décoratifs : l'état « composté » existe aussi en texte.
- **`prefers-reduced-motion`** : pas de clapets animés (changement direct), pas d'amortissement (saut direct au billet), ciel et soleil figés, pas de rebond de tampon.
- **Performance** : moins de 2 s au premier affichage sur mobile, pas de calcul de mise en page à chaque pixel de défilement hors de la scène, `requestAnimationFrame` pour la scène, flou limité aux éléments visibles, images en WebP avec dimensions déclarées.
- **Responsive** : 375 px, 768 px, 1280 px, 1440 px. Pas de défilement horizontal.
- **Partage et référencement** : `lang="fr"`, titre et description depuis `site.json > meta`, balises Open Graph et Twitter card avec une image d'aperçu statique 1200 × 630 générée au build à partir de l'accroche, favicon, `404.html` qui renvoie à l'accueil (dans l'esprit du design system : panneau « SUPPRIMÉ »), `robots.txt` et `sitemap.xml`.
- **Critères d'acceptation** : Lighthouse mobile ≥ 90 en performance, accessibilité, bonnes pratiques et SEO ; zéro erreur dans la console ; navigation complète au clavier ; tests à 375 px et 1440 px ; URL publique qui répond, avec le bon aperçu quand le lien est collé dans LinkedIn ou un mail.

## 9. Technique

- Site statique hébergé sur **GitHub Pages**, sans frais (dépôt public).
- **Astro** (sortie statique) + TypeScript, sans framework d'interface. La scène, le panneau à clapets, le billet déplié et le compostage sont des modules TypeScript autonomes, chargés par la page.
- Les variables CSS viennent de `design-system/tokens.json` ; les composants reprennent les classes de `design-system/components/bundle.css`.
- Déploiement automatique par GitHub Actions (`actions/upload-pages-artifact` puis `actions/deploy-pages`) à chaque push sur `main`. Dans GitHub : Settings → Pages → Source : « GitHub Actions ».
- Adresse cible : la racine de `https://<pseudo>.github.io`, ce qui suppose un dépôt nommé `<pseudo>.github.io`. Le chemin de base est déterminé automatiquement au build, pour que le site fonctionne aussi à `https://<pseudo>.github.io/portfolio/` tant que le dépôt n'est pas renommé.

## 10. Hors périmètre de la V1

Quiz, bibliothèque, « En dehors du bureau », version anglaise, réglage du « ressort » du défilement. Prévoir la place dans la structure (§ 3.6), sans les construire tant que le contenu n'existe pas.
