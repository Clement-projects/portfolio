# Chip

Étiquette de thème : filtre bascule (`aria-pressed`) ou étiquette affichée en tête d'un billet.

- 26px de haut, `radius-sm`, texte `small` (12,5px, 500).
- Actif : fond `ink`, texte `on-ink`. Inactif : verre blanc à 75 %, texte `muted`.
- `.chip.init` : la seule variante teintée, pour « ✦ Initiative ».
- Les filtres sont **secondaires** : ils restent repliés derrière le lien discret `.filt-toggle` « Filtrer par thème ⌄ » (`aria-expanded`).

Le consommateur fournit la liste des thèmes et le filtrage.
