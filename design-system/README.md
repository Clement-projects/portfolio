# Design system · Portfolio Clément Schuler

Un voyage en train, imprimé sur papier crème. Ce système décrit l'identité du portfolio de Clément Schuler (site-CV, supports de candidature). Il sert de source de vérité aux couleurs, typographies, espacements et composants, et dit comment composer ce qui n'existe pas encore.

**Source :** le prototype validé `PortfolioV2` (30/11/2026), palette Terracotta, polices « Billet imprimé ». Le comportement (défilement « un geste, un billet », panneau à clapets animé) est décrit dans la spécification du site (`SPEC.md`), pas ici.

## L'idée en une phrase

Le parcours de Clément est un **voyage** : chaque expérience est un **billet**, les expériences se regroupent en **5 étapes**, le **terminus est Marseille**, et les initiatives sont des **cartes bonus** cachées dans les billets, **à composter**.

Tout élément nouveau doit pouvoir se décrire avec ce vocabulaire : billet, talon, perforation, tampon, panneau des départs, quai, voiture, place, terminus. Si un élément ne trouve pas sa place dans la métaphore, il reste neutre et sobre plutôt que de forcer un clin d'œil.

## Voix et contenu

- **À qui l'on parle :** fondateurs et recruteurs de startups environnement à Aix-Marseille, pressés, curieux.
- **Vouvoiement**, en français. Les libellés d'interface sont aussi au vouvoiement (« Montez à bord », « à vous de les composter »).
- **Ton chaleureux, humour discret** (4 sur 5 sur l'échelle de la timidité). Au plus un clin d'œil par bloc. Exemple : « Billet valable pour un échange autour d'un café. Non remboursable, mais toujours échangeable. »
- **Montrer plutôt qu'affirmer :** des faits, des chiffres confirmés, des anecdotes. Jamais « passionné », « dynamique », « force de proposition ».
- **Transparence :** chaque billet dit ce qui a moins plu, toujours tourné vers soi et ce qu'on en a appris.
- **Formats :** une accroche fait 2 phrases au plus. Une rubrique fait 1 à 3 phrases. Les chiffres suivent le format « valeur | libellé court », 3 au plus par billet.
- **Typographie française :** espaces insécables avant `: ; ? !` et à l'intérieur des « guillemets », apostrophe courbe ’, tiret demi-cadratin pour les périodes (2023 – 2025), flèche → pour un trajet.
- **Le vocabulaire du rail en capitales mono** pour les libellés : DÉPARTS, ARRÊT, ÉTAPE, VOITURE, PLACE, CLASSE, DESTINATION, ALLER SIMPLE, VOUS ÊTES ICI, COMPOSTÉ.

## Fondations visuelles

### Couleur : du papier, de l'encre, une seule couleur de signal

La page est **neutre et chaude** : papier crème (`paper`), fond doux (`soft`), encre brun très foncé (`ink`), gris chauds (`muted`, `label`). Le ciel (`sky-*` le jour, `dawn-*` à l'aube) est un dégradé vertical en fond de page. Il passe de l'aube en haut de page au plein jour en fin de voyage, avec un soleil flou (`sun-core` → `sun-halo`) qui monte.

**La terracotta (`accent`) est réservée à l'essentiel**, sans exception :
1. le bouton principal (un seul par écran : « Monter à bord », « Me contacter ») ;
2. les tampons (`stamp`) ;
3. la gare en cours dans le panneau ;
4. l'étiquette « VOUS ÊTES ICI » ;
5. le repère d'une initiative.

Tout le reste est neutre. Si vous hésitez à utiliser `accent`, n'utilisez pas `accent`.

Contrastes vérifiés (AA) : `ink` sur `paper` 15,8:1 ; `muted` 6,8:1 ; `label` 5,5:1 (4,8:1 sur `soft`, limite basse) ; blanc sur `accent` 5,7:1 ; `on-ink` sur `ink` 15,8:1. Ne jamais éclaircir `label` ni poser du texte `label` sur le ciel `sky-top` en dessous de 12px.

### Typographie : un billet imprimé

Quatre familles, chacune avec un rôle précis :
- `title` (IBM Plex Sans Condensed, 600, approche -0,01em) : titres, condensés comme une destination imprimée.
- `body` (IBM Plex Sans, 400/500) : texte courant à 16px, interligne 1,55 à 1,65.
- `mono` (IBM Plex Mono, 500/600) : tout ce qui est « imprimé par la machine », c'est-à-dire libellés de champs, dates, numéros, chiffres, trajets. Libellés en capitales, espacés de 0,08 à 0,12em.
- `flap` (JetBrains Mono, 700) : réservée aux clapets du panneau des départs.

Les polices sont servies par Google Fonts (`display=swap`). Elles ne sont pas déposées dans le système : `IBM Plex Sans Condensed` 500/600, `IBM Plex Sans` 400/500/600, `IBM Plex Mono` 400/500/600 et `JetBrains Mono` 500/700.

### Formes

- **Arrondis modestes** : `radius-sm` 6, `radius-md` 10, `radius-ticket` 14, `radius-lg` 16, `radius-xl` 20. Là où `corner-shape: squircle` est pris en charge, on passe en squircle avec des rayons plus grands (10 / 16 / 26 / 32), en amélioration progressive. Jamais de formes « pilule » sur les boutons.
- **Le billet** est la forme signature : corps et talon séparés par une perforation en pointillés (`border-perforation`, couleur `perforation`), avec deux encoches demi-circulaires de 9px de rayon en haut et en bas de la ligne de perforation (masque CSS). On y trouve aussi un code-barres en `repeating-linear-gradient` d'encre à 70 % d'opacité.
- **Filets plutôt qu'ombres.** Les bordures `line` de 1px structurent tout. Les ombres sont rares et nommées : clapets (`shadow-flap`), billet en cours (`shadow-ticket`), fenêtre du billet déplié (`shadow-dialog`).
- **Verre** (`glass` + `glass-edge` + flou `blur-glass`) uniquement pour la barre de navigation, le panneau de la frise, les billets empilés et le sélecteur de trajet. Le billet en cours est toujours opaque (`paper`).

### Mouvement

- Courbes : `ease-out` = `cubic-bezier(.23,1,.32,1)` pour les réponses, `ease-io` = `cubic-bezier(.77,0,.175,1)` pour la pastille du sélecteur.
- Durées : 120ms pour un survol ou un appui (échelle .97), 200ms pour la flèche d'un bouton (+3px), 300ms pour la pastille, 350 à 450ms pour l'expansion d'un billet, 450ms pour le tampon (rebond `cubic-bezier(.34,1.56,.64,1)`, de 1,8× à 1×).
- Clapets : 190ms par bascule, cascade de 45ms de gauche à droite.
- Défilement de la scène : amortissement `q += (cible − q) × 0,14` par image.
- `prefers-reduced-motion` : aucune animation, aucun amortissement, changements directs.

### Iconographie

Pas d'emoji, pas d'illustrations. Quelques icônes linéaires à trait de 1,5 à 2px, à bouts arrondis, en `currentColor` : flèche →, chevrons ↑ ↓, croix de fermeture, losange ✦ pour les initiatives. Une icône seule est toujours un `icon-btn` de 40 × 40px avec un `aria-label`. Le mini Rubik's cube (15px, 9 cases) est le seul gimmick graphique. Il reste discret, à côté du compteur d'initiatives compostées.

## Composants

| Composant | Rôle |
|---|---|
| `Button` | Bouton principal (terracotta), secondaire, discret, verre, grand, sur fond sombre, bouton-icône. |
| `Segmented` | Sélecteur de trajet « complet / express » à pastille glissante, en verre. |
| `Chip` | Étiquette de thème (filtre) et lien discret « Filtrer par thème ». |
| `SplitFlap` | Clapets du panneau des départs, version claire. |
| `Stamp` | Tampon « À COMPOSTER » (pointillés) et « COMPOSTÉ » (plein). |
| `Ticket` | Billet compact (empilé) et billet en cours (« VOUS ÊTES ICI »). |
| `FareFields` | Champs du billet déplié : rangée de champs, cases de rubrique, encadré « Ce que j'en retiens », petits caractères. |
| `Terminus` | Carte sombre d'appel à l'action de fin de page. |

Les styles partagés sont dans `components/bundle.css`. Il n'y a pas de bibliothèque JS : ce sont des classes CSS (`btn`, `seg`, `chip`, `flap`, `stamp`, `ticket`, `fare-*`, `terminus`) à reprendre dans le site.

## Composer ce qui n'existe pas encore

Les sections suivantes ne sont pas encore dessinées. Voici comment les dériver du système, à valider avec Clément avant de les construire.

- **Pause ludique (quiz) :** chaque question est un **billet** (corps : la question en `ticket-title` ; talon : « QUESTION 3/8 »). Les réponses sont des `Chip` élargis ou des `btn` secondaires. Une bonne réponse pose le tampon « COMPOSTÉ ». La dernière débloque la 9e case du cube. Pas de rouge ni de vert : la réponse juste se signale par le tampon et un texte, jamais par la couleur seule.
- **Bibliothèque :** chaque publication est un **billet compact** (sans talon développé). En `eyebrow`, le type (LIVRE BLANC, PANORAMA, ARTICLE) ; puis le titre en `title-sm`, l'année en mono, et un `btn` secondaire « Lire → ».
- **En dehors du bureau :** des **cartes de consigne** ou étiquettes de bagage (forme `radius-md`, filet `line`, un œillet décoratif en `radius-round`). La philosophie vient en premier ; échecs et Rubik's cube en « fun facts ».
- **Pages d'erreur ou vides :** un panneau à clapets qui affiche « RETARDÉ » ou « SUPPRIMÉ », avec une phrase d'humour discret et un bouton vers l'accueil.

## Autres supports (CV, lettres, LinkedIn)

- **CV PDF et lettres :** fond `paper`, texte `ink`, titres en `title`, libellés de section en `mono` capitales `label`, un seul élément `accent` (le nom ou un filet). Corps 10,5 à 11pt en `body`. Le billet peut servir de bloc d'en-tête (coordonnées dans le talon).
- **Bannière LinkedIn (1584 × 396) :** ciel `dawn-*` → `sky-*`, un billet « DÉPART 2017 → ARRIVÉE MARSEILLE » à droite, l'accroche en `title`. Pas de photo dans la bannière.
- **Signature mail :** nom en `body` 500, rôle en `muted`, lien vers le site. Pas d'image.

## À faire / à ne pas faire

- Utiliser **un seul** bouton terracotta par écran. Pas de terracotta décorative.
- Préférer un filet `line` à une ombre. Ne pas cumuler ombre et verre.
- Écrire les libellés en mono capitales. Ne pas mettre de capitales dans le texte courant.
- Garder la métaphore sur l'essentiel. Ne pas transformer chaque bouton en jeu de mots ferroviaire.
- Pas de dégradé bleu-violet, pas de cartes à emoji, pas de cartes à bordure gauche colorée.
