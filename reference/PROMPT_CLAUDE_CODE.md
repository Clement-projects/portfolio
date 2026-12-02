# Prompt Claude Code · portfolio-CV · v2 (02/12/2026)

## Avant de coller le prompt (10 min, une fois)

1. Créer un compte GitHub et choisir le pseudo avec soin : l'adresse du site sera `pseudo.github.io`.
2. Créer un dépôt public nommé exactement `pseudo.github.io`, avec un README.
3. Y déposer le contenu du kit (`CLAUDE.md`, `SPEC.md`, `reference/`), puis **remplacer `content/billets.json` et `content/site.json` par les deux fichiers de cet export**.
4. Facultatif : ajouter `assets/photo.jpg` et `assets/CV_Clement_Schuler.pdf`. Le site doit fonctionner sans, et on les ajoutera plus tard.
5. Ouvrir claude.ai/code, connecter GitHub, choisir le dépôt et coller le prompt ci-dessous.

---

## Le prompt

```txt
Bonjour ! On construit mon portfolio-CV : un site d'une seule page, hébergé sur GitHub Pages. L'objectif de cette session est d'arriver à une URL publique que je peux envoyer à un fondateur ou à un recruteur. Le site doit donc être prêt à déployer et réellement en ligne à la fin.

Tout est dans ce dépôt :
- CLAUDE.md : comment travailler avec moi (à suivre en permanence) ;
- SPEC.md : la spécification complète ;
- reference/prototype-v2.dc.html : le prototype validé, référence visuelle et comportementale ;
- content/billets.json et content/site.json : le contenu validé. Ne modifie aucun texte. Leur format prime sur SPEC.md § 6, écrit avant le changement de structure décrit plus bas ;
- assets/ : ma photo et mon CV PDF, qui peuvent manquer (prévois un repli propre).

CHANGEMENT DE STRUCTURE (prioritaire sur SPEC.md)
1. 9 arrêts au lieu de 17 : 8 billets et le Terminus Marseille (terminus: true), regroupés en 5 étapes (billets.json > etapes). Le panneau à clapets affiche l'année et l'étape du billet en cours.
2. Les initiatives ne sont plus des billets. Ce sont des cartes bonus (billet.cartes_bonus[]), cachées dans le billet déplié. Chaque carte apparaît fermée, avec sa bulle, et marquée « ✦ À composter ». Le visiteur l'ouvre (clic, Entrée ou Espace) pour lire son texte, et elle passe à « Composté ».
3. Un billet avec initiative_billet: true (Happy Soil) est lui-même une initiative : il est composté dès l'ouverture du billet, et sa bulle_initiative sert d'aperçu.
4. Le compteur « ✦ X / N initiatives compostées » calcule N à partir des données (aujourd'hui 11), sans valeur en dur. La progression est gardée dans localStorage, avec try/catch. Un petit message s'affiche quand tout est trouvé.
5. Le trajet express garde les billets avec trajet_express: true.
6. Une rubrique ou un champ à null ne s'affiche pas, et ne laisse ni titre orphelin ni espace vide. Les rubriques de detail gardent cet ordre et ces titres : Le contexte · Ce que j'ai fait · Ce qui a été structurant · Ce qui m'a différencié · Ce que j'ai aimé · Ce que j'ai moins aimé · Ce que j'en retiens.
7. Le quiz, la bibliothèque et « En dehors du bureau » sont prévus pour la V2. Tant que site.json > v2 vaut null, on ne les affiche pas, mais le code doit pouvoir les accueillir plus tard.
8. La fin de page « Terminus Marseille » utilise site.json > terminus, affiche la carte bonus du billet terminus, puis les boutons Me contacter (mailto), LinkedIn et CV PDF. Un bouton dont la valeur est null est masqué. La note « pourquoi_ce_site » est discrète.

MISE EN LIGNE (obligatoire, de bout en bout)
- Un site statique, avec un build reproductible, déployé par GitHub Actions (actions/upload-pages-artifact et actions/deploy-pages) à chaque push sur main, et servi à la racine de https://<pseudo>.github.io.
- Au bon moment, dis-moi exactement quoi cliquer dans Settings → Pages (Source : GitHub Actions). Si une action de ma part est nécessaire sur GitHub, donne-la en une ligne.
- Le site doit être prêt à partager :
  - title et meta description depuis site.json > meta, lang="fr" ;
  - balises Open Graph et Twitter card, avec une image d'aperçu statique 1200×630 générée au build à partir de l'accroche ;
  - un favicon, un 404.html qui renvoie à l'accueil, un robots.txt et un sitemap.xml.
- Le lien personnalisé ?pour=Entreprise affiche salutation_personnalisee, avec le nom échappé, limité à 40 caractères et nettoyé des caractères spéciaux. Sans paramètre, il affiche salutation_defaut, ou rien si c'est null.
- Le compteur de visites GoatCounter ne s'active que si site.json > goatcounter est renseigné.
- Avant de déclarer « fini », vérifie :
  - Lighthouse mobile ≥ 90 en performance, accessibilité, bonnes pratiques et SEO ;
  - zéro erreur dans la console ;
  - une navigation complète au clavier, avec un focus visible ;
  - le respect de prefers-reduced-motion ;
  - des tests à 375 px et à 1440 px ;
  - une URL publique qui répond, avec le bon aperçu quand on colle le lien dans LinkedIn ou dans un mail.

MÉTHODE
1. Lis CLAUDE.md, puis SPEC.md en entier, puis le prototype : HTML, styles et classe Component, en particulier le défilement de la scène (onWheel, stepBy, exitStage, l'amortissement de q) et les méthodes tile/tick du panneau à clapets. Lis enfin les deux JSON.
2. Dis-moi en 5 lignes ce que tu as compris et ce qui te semble le plus risqué techniquement.
3. Propose un plan par étapes livrables : la stack retenue avec une phrase de justification, l'arborescence et le workflow de déploiement. La première étape doit mettre en ligne une version minimale mais propre : l'accueil, les billets lisibles en liste, le terminus et le contact. J'aurai ainsi une URL partageable dès la fin de cette étape. Les étapes suivantes ajoutent la scène plein écran « un geste, un billet », le panneau à clapets, les billets dépliés, les cartes bonus et le compteur, puis la finition et les vérifications.
4. Attends ma validation avant d'écrire du code. Ensuite, avance une étape à la fois, avec la vérification de CLAUDE.md à la fin de chacune et l'URL en ligne après chaque étape fusionnée.
```
