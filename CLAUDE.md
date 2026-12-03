# Portfolio de Clément — consignes pour Claude Code

## Le projet
Site-CV d'une page, hébergé sur GitHub Pages. Tout est décrit dans `SPEC.md` : lis-le en entier avant toute chose. Le dossier `design-system/` est la source de vérité visuelle (lis d'abord `design-system/README.md`, puis `tokens.json` et `components/bundle.css`) : les variables CSS du site viennent de `tokens.json`, et toute nouvelle section se compose à partir de ces composants. La référence visuelle et comportementale est `reference/prototype-v2.dc.html` (prototype validé). Ouvre-le pour retrouver les valeurs exactes (couleurs, tailles, timings, logique du défilement), mais ne le copie pas tel quel : c'est un format de prototypage, pas du code de production.

## Comment travailler avec moi
- Je ne suis pas développeur web. Explique tes choix techniques en une ou deux phrases simples, sans jargon inutile.
- Réponds en français.
- Commence par un plan (mode plan) et attends ma validation avant d'écrire du code.
- Avance par étapes livrables, dans cet ordre : 1) version minimale en ligne (accueil, billets en liste, terminus, contact, partage), 2) scène des billets, 3) panneau à clapets, 4) billet déplié, cartes bonus et compteur, 5) finitions et vérifications. La V1 est livrée (02/12/2026) : désormais, chaque évolution est une petite étape vérifiée.
- À la fin de chaque étape : lance le site en local, vérifie-le toi-même (captures si possible), dis-moi quoi regarder et comment (`npm run dev` puis l'adresse), puis propose un commit.
- Ne modifie jamais le contenu (textes) de `content/*.json` sans me le demander. S'il manque un champ, affiche un repli propre et signale-le.
- Ne publie jamais mon numéro de téléphone : le CV de `assets/` est une version publique sans numéro.
- Pas de dépendance lourde sans justification. Pas de framework d'interface (React, Vue) sauf si tu me prouves que c'est nécessaire.

## Règles de design non négociables
- Terracotta `#A84B2A` uniquement pour l'essentiel (actions, tampons, gare en cours, « VOUS ÊTES ICI », initiatives).
- Polices : IBM Plex Sans Condensed, IBM Plex Sans, IBM Plex Mono, JetBrains Mono pour les clapets.
- Défilement naturel : la page défile toujours normalement (jamais de défilement bloqué ni détourné) ; dans la scène, épinglée, c'est la position de défilement qui fait avancer les billets, avec un palier lisible par billet (décision du 03/12/2026, remplace « un geste = un billet »).
- Les filtres restent discrets (repliés par défaut).
- Panneau à clapets en version claire.
- `prefers-reduced-motion` respecté partout.

## Vérifications avant chaque commit
- `npm run build` passe sans erreur ni avertissement.
- Pas de défilement horizontal à 375 px.
- Navigation complète au clavier, focus visible.
- Lighthouse mobile ≥ 90 en performance, accessibilité, bonnes pratiques et SEO ; zéro erreur dans la console.
