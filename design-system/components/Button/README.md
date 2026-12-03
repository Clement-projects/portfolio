# Button

Bouton d'action : principal (terracotta), secondaire, discret, verre, grand, sur fond sombre, et bouton-icône carré.

- `.btn.primary` : la seule action terracotta de l'écran (« Monter à bord », « Me contacter »). Un seul par écran.
- `.btn` : action secondaire (CV PDF, Lire →), fond `surface`, filet `line`.
- `.btn.ghost` : liens de navigation.
- `.btn.glass` : posé sur le ciel, à côté du bouton principal.
- `.btn.lg` : appel principal de l'accueil (46px).
- `.btn.on-dark` / `.btn.on-dark-2` : sur la carte Terminus et le bandeau du billet déplié.
- `.icon-btn` : 40 × 40px, `aria-label` obligatoire.

Hauteur 40px (46px en grand), zone cliquable élargie de 3px. Survol : fond `soft` (le bouton principal fonce de 8 %). Appui : échelle .97 en 120ms. La flèche `.arw` avance de 3px au survol. Le consommateur fournit le libellé, l'icône éventuelle et le lien ou l'action.
