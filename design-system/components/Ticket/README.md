# Ticket

Le billet de train : forme signature du système. Un corps (le contenu) et un talon (voiture, place, année, tampon, code-barres) séparés par une perforation avec deux encoches.

- Fond `paper`, `radius-ticket`, talon de 168px séparé par des pointillés `perforation`. Les encoches de 9px viennent d'un masque `radial-gradient` aligné sur la perforation.
- **Billet en cours** : opaque, ombre `shadow-ticket` posée en `drop-shadow` sur `.ticket-wrap` (pour suivre les encoches), étiquette `.here` « VOUS ÊTES ICI » en terracotta, titre `ticket-title`, accroche `muted` limitée à 2 lignes, 3 chiffres au plus, bouton « Ouvrir le billet ».
- **Billet empilé** (`.stacked`) : verre, 82px, n'affiche que l'arrêt, l'étape, le titre (18px, `muted`) et l'année.
- Sous 760px : plus de masque ni de code-barres, le talon passe sous le corps sur une ligne.

Le consommateur fournit les données du billet (`content/billets.json`). L'empilement et le défilement « un geste, un billet » sont décrits dans `SPEC.md`.
