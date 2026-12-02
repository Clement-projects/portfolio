# Portfolio de Clément Schuler — Spécification

Version du 30/11/2026. Ce document décrit le site à construire. La référence visuelle et comportementale est le prototype `reference/prototype-v2.dc.html` (format « Design Component » de Claude : du HTML + une classe JS `Component` dont `renderVals()` calcule les styles). **On ne réutilise pas ce fichier tel quel** : on s'en sert pour retrouver les couleurs, les tailles, les animations et les règles de défilement, puis on recode proprement.

## 1. Objectif

Un site-CV d'une seule page, mis en lien dans les candidatures de Clément. Cible : fondateurs et recruteurs de startups environnement à Aix-Marseille (rôles de stratégie, positionnement, bras droit de CEO). En moins de 30 secondes, le visiteur doit savoir qui est Clément, ce qu'il cherche, et sentir qu'il lance des choses lui-même.

## 2. Direction artistique : le voyage en train

- **Métaphore** : le parcours est un voyage. Chaque expérience est un **arrêt** (17 au total), présenté comme un **billet de train**. Les arrêts sont regroupés en **6 étapes** (Formation, Engagement, Conseil, Entreprendre, Data & ESG, Cap sur Marseille). Le **terminus est Marseille**.
- **Panneau à clapets** (façon tableau des départs Solari, en version claire) : il affiche l'année et l'étape du billet en cours. Chaque caractère est un clapet coupé en deux qui bascule (moitié haute qui tombe, moitié basse qui se pose).
- **Billets compostés** : 8 billets cachent une initiative. Ils portent un tampon en pointillés « À COMPOSTER ✦ ». Ouvrir le billet le composte (tampon rouge « COMPOSTÉ ✦ année »), et un compteur « X / 8 billets compostés » avance.
- **Gimmick discret** : un mini Rubik's cube de 15 px à côté du compteur, dont les cases se colorent avec les billets compostés. Rien de plus.
- **Ton** : vouvoiement, chaleureux, humour « timide 4 sur 5 ». Transparence : chaque billet dit ce que Clément a aimé et moins aimé, sans jamais critiquer un employeur ou un client.

### Couleurs (palette Terracotta)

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

**Règle d'or : la terracotta est réservée à l'essentiel.** Elle sert uniquement aux boutons d'action (« Monter à bord », « Me contacter »), aux tampons, à la gare en cours dans la frise, à l'étiquette « VOUS ÊTES ICI » et au repère « Initiative ». Tout le reste est neutre.

### Typographie (« Billet imprimé »)

- Titres : **IBM Plex Sans Condensed** 600.
- Texte : **IBM Plex Sans** 400/500, 16 px de base, interligne 1,55 à 1,7.
- Libellés, dates, chiffres : **IBM Plex Mono** 500, petites capitales espacées.
- Clapets du panneau : **JetBrains Mono** 700.
- Polices chargées depuis Google Fonts avec `display=swap`.

### Formes

- Arrondis modestes : 6, 10, 16 et 20 px. Là où `corner-shape: squircle` est pris en charge, l'utiliser (amélioration progressive) avec des rayons un peu plus grands.
- Billets : papier crème, encoches de perforation en haut et en bas de la ligne qui sépare le corps du talon (masque CSS à deux `radial-gradient`), talon séparé par des pointillés, code-barres en `repeating-linear-gradient`.
- Verre (`backdrop-filter`) uniquement pour la barre de navigation, le panneau de la frise et les billets empilés. Le billet en cours est opaque.

## 3. Structure de la page

1. **Barre de navigation** (verre) : nom, liens « Le voyage », « Pause ludique », « Bibliothèque », bouton secondaire « CV PDF », bouton principal « Me contacter » (mailto).
2. **Accueil** : salutation personnalisable (« Bonjour l'équipe [Entreprise] », voir § 7), accroche, ligne « qui / quoi / où », invitation au voyage, boutons « Monter à bord » et « Pause ludique · 1 min », photo.
3. **Sélecteur de trajet** : « Trajet complet (17) / Trajet express (6) » en sélecteur à pastille qui glisse. Lien discret « Filtrer par thème ⌄ » qui déplie des étiquettes de filtre (fonction secondaire, à ne pas mettre en avant).
4. **Le voyage** : scène plein écran (voir § 4).
5. **Terminus** : carte sombre « Et maintenant, on en parle ? » avec « Me contacter », LinkedIn, CV PDF.
6. Sections à venir (hors V1 si le contenu n'est pas prêt) : Pause ludique (quiz), Bibliothèque, En dehors du bureau.

## 4. Le voyage : un geste, un billet

C'est le cœur du site et la partie la plus délicate. Reproduire fidèlement le comportement du prototype.

- **Scène** : une section haute d'un écran (`100dvh`). À gauche, le **panneau de la frise** (230 px, verre, centré verticalement) : « DÉPARTS → MARSEILLE », l'année en 4 clapets, « ÉTAPE n/6 » et l'étape en 12 clapets, la liste des 6 étapes (pastille terracotta sur l'étape en cours, pleines pour les étapes passées), le compteur de billets compostés avec le mini cube. À droite, les **billets empilés**. Sur le bord droit : flèches ↑ ↓, réglette cliquable des arrêts (initiatives teintées), compteur « 05/17 », lien « Aller au terminus → ».
- **Entrée et sortie** : la page défile normalement jusqu'à la scène. Quand la scène atteint le haut de l'écran, le défilement de la page se fige et les gestes pilotent les billets. Au-delà du dernier billet, la page reprend son défilement vers le terminus ; avant le premier, elle remonte vers l'accueil.
- **Un geste = un billet** :
  - molette ou trackpad : un geste est une suite d'événements `wheel` sans pause de plus de 180 ms ; dès que le cumul dépasse ~24 px, on passe d'un billet et on ignore le reste du geste (fin d'élan du trackpad). Un nouveau geste est reconnu soit après une pause de 180 ms, soit quand l'amplitude remonte nettement (plus de 1,8 fois la précédente et plus de 30 px) au moins 260 ms après le début du geste ;
  - tactile : un glissé de plus de 45 px fait passer un billet ;
  - clavier : ↓, Page suivante et Espace pour avancer, ↑ et Page précédente pour reculer, Début et Fin ;
  - clic sur un billet empilé : y aller ; clic sur le billet en cours : l'ouvrir.
- **Animation** : une position continue `q` suit la cible avec un amortissement (`q += (cible − q) × 0,14` par image). Toute la mise en page est calculée à partir de `q`, ce qui donne des transitions fluides et interruptibles.
- **Empilement** : le billet en cours fait au moins la hauteur du panneau (environ 440 px) et occupe le centre. Les billets passés s'empilent au-dessus, les suivants en dessous. On n'en voit qu'une tranche de 11 px décalée, un peu plus petite à chaque rang (échelle −4 %), et ils s'effacent au-delà de 5 rangs. Le contenu du billet en cours (étiquettes de thème, accroche, chiffres, « Ouvrir le billet », voiture et place) se déroule avec l'expansion ; les billets compacts n'affichent que l'arrêt, l'étape, le titre et l'année.
- **Panneau** : les clapets basculent vers l'année et l'étape du billet en cours (190 ms par clapet, cascade de 45 ms de gauche à droite, directement sur le bon caractère).
- **Consigne** : au premier passage, une pastille « Un geste, un billet : molette, glisser ou flèches ↑ ↓ » s'affiche en bas et disparaît au premier geste.
- **Mobile** (< 760 px) : le panneau devient une barre fine en haut de la scène (année en clapets, étape, progression). Les billets prennent toute la largeur, le talon passe au-dessus.

## 5. Le billet déplié

S'ouvre au clic sur le billet en cours (fenêtre modale par-dessus la page, voile léger). Il a la forme d'un grand billet :

- **Bandeau** sombre en haut (reste visible au défilement) : « BILLET N° 11 · ALLER SIMPLE », l'étape, bouton fermer.
- **Corps** : trajet « DÉPART 2023 → ARRIVÉE 2025 » avec le lieu ; « DESTINATION » et le titre en grand ; une rangée de champs (classe, thèmes, arrêt) ; l'accroche ; les chiffres en champs ; les six rubriques en cases sur deux colonnes (le contexte, ce que j'ai fait, ce qui a été structurant, ce qui m'a différencié, ce que j'ai aimé, ce que j'ai moins aimé) ; « Ce que j'en retiens » dans un encadré en pointillés ; mention en petits caractères « Billet valable pour un échange autour d'un café. Non remboursable, mais toujours échangeable. »
- **Talon** à droite, séparé par une perforation avec encoches : voiture, place, année, code-barres, tampon, boutons « Billet précédent » et « Billet suivant ».
- Fermeture : bouton, clic en dehors, Échap. Le focus est piégé dans la fenêtre puis rendu au billet d'origine. La page derrière ne défile pas.

## 6. Contenu

Le contenu ne doit **jamais** être écrit en dur dans les composants. Il vient de deux fichiers fournis par Clément :

- `content/billets.json` : les 17 billets (schéma ci-dessous) ;
- `content/site.json` : accueil, étapes, fin, contact, et plus tard quiz, bibliothèque, « En dehors du bureau ».

```json
{
  "id": "happy-soil",
  "arret": 11,
  "annee": "2024",
  "periode": "2024",
  "lieu": "En parallèle d’EY",
  "etape": 4,
  "titre": "Happy Soil, fondateur",
  "court": "Happy Soil",
  "themes": ["Initiative", "Entrepreneuriat", "Climat & ESG"],
  "initiative": true,
  "express": true,
  "accroche": "…",
  "bulle": "…",
  "chiffres": [{ "v": "150+", "l": "ventes en 3 mois" }],
  "lien": null,
  "rubriques": { "contexte": "…", "fait": "…", "structurant": "…", "differenciant": "…", "aime": "…", "moins_aime": "…", "retenu": "…" }
}
```

Une rubrique vide vaut `null` et ne s'affiche pas en production.

## 7. Détails fonctionnels

- **Salutation personnalisée** : `?pour=Enercoop` dans l'adresse affiche « Bonjour l'équipe Enercoop ». Sans paramètre, la salutation est masquée. Échapper la valeur (pas d'injection HTML).
- **Trajet express** : ne garde que les billets marqués `express`.
- **Filtres** : par thème, repliés par défaut.
- **Ciel** : le dégradé passe de l'aube (haut de page) au plein jour (fin du voyage), et un soleil flou monte doucement.

## 8. Qualité

- Accessibilité : contrastes AA, focus visible partout, tout est utilisable au clavier, rôles et libellés ARIA corrects, fenêtre modale conforme.
- `prefers-reduced-motion` : pas de clapets animés (changement direct), pas d'amortissement (saut direct au billet), ciel et soleil figés.
- Performance : moins de 2 s au premier affichage sur mobile, pas de calcul de mise en page à chaque pixel de défilement hors de la scène, `requestAnimationFrame` pour la scène, flou limité aux éléments visibles, images en WebP avec dimensions déclarées.
- Responsive : 375 px, 768 px, 1280 px, 1440 px. Pas de défilement horizontal.
- SEO de base : titre, description, balises Open Graph (aperçu du lien quand il est collé dans un mail ou sur LinkedIn), favicon.

## 9. Technique

- Site statique hébergé sur **GitHub Pages**, sans frais.
- Recommandé : **Astro** (sortie statique) + TypeScript, sans framework d'interface ; la scène, le panneau à clapets et la fenêtre du billet en modules TypeScript autonomes. Une alternative en Vite + TypeScript simple est acceptable si elle est mieux justifiée.
- Déploiement automatique par GitHub Actions à chaque push sur `main`.
- Compteur de visites respectueux de la vie privée (GoatCounter), optionnel.

## 10. Hors périmètre de la V1

Quiz, bibliothèque, « En dehors du bureau », version anglaise, réglage du « ressort » du défilement. Prévoir la place dans la structure, sans les construire tant que le contenu n'existe pas.
