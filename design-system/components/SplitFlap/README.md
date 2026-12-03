# SplitFlap

Clapet de tableau des départs (type Solari), **version claire** : affiche l'année (4 clapets) et l'étape (15 clapets, la longueur de « ARTS ET MÉTIERS » ; au-delà, on utilise `nom_panneau`) du billet en cours.

- `.flap.year` : 44 × 62px, JetBrains Mono 700 à 40px, `radius-sm`.
- `.flap.word` : environ 12 × 26px (15 clapets dans le panneau), 14px, `radius-xs`, couleur `muted`.
- Le fond est `surface` en haut et `flap-bottom` en bas, avec une charnière `perforation` et l'ombre `shadow-flap`.
- Animation : bascule de 190ms par clapet, cascade de 45ms, directement vers le bon caractère. L'implémentation complète (deux moitiés en `rotateX`) est dans le prototype (méthodes `tile` et `tick`). Cette fiche montre une version simplifiée.
- Le groupe porte un `aria-label` avec la valeur lisible. Avec `prefers-reduced-motion`, le changement est direct.

Jamais en version sombre, jamais pour du texte courant.
