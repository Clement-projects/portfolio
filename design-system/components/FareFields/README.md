# FareFields

Les éléments du **billet déplié** (fenêtre modale) : bandeau sombre, trajet DÉPART → ARRIVÉE, destination, rangée de champs, cases de rubrique, encadré « Ce que j'en retiens » et petits caractères.

- `.fare-band` : 52px, fond `ink`, libellés `on-ink`. Il reste visible au défilement (sticky) et contient le bouton fermer.
- `.fare-route` : années en `figure-xl` (mono 38px), flèche pointillée `label`, lieu en `muted`, perforation dessous.
- `.fare-fields` : champs côte à côte séparés par des filets `line`, libellé `.lbl` et valeur (`.fare-val` ou `.fare-fig`).
- `.fare-box` : une rubrique (titre en `.lbl` capitales, texte en `.prose`), deux colonnes, une seule sous 760px.
- `.fare-note` : encadré en pointillés réservé à « Ce que j'en retiens ».
- `.fare-fine` : mentions en mono 11,5px `label`.

Le talon latéral (voiture, place, code-barres, tampon, précédent / suivant) reprend celui du `Ticket`, élargi à 250px. Fenêtre accessible : focus piégé, Échap, clic hors du billet pour fermer.
