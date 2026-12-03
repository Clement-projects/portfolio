# Stamp

Tampon circulaire qui marque les initiatives (cartes bonus et billets-initiatives) : en pointillés « À COMPOSTER » tant qu'elles ne sont pas découvertes, puis plein « COMPOSTÉ » avec l'année.

- 86px de diamètre (60px sur un billet empilé, 64px sur mobile), mono, couleur `stamp` (alias `accent`).
- `.todo` : contour `border-perforation` en pointillés, rotation -8°, opacité .85.
- `.done` : contour plein `border-stamp`, rotation -14°, fond papier translucide. Apparition en 450ms avec rebond (de 1,8× à 1×).
- Un tampon est décoratif. L'information « composté » doit aussi exister en texte (compteur « ✦ 3 / 11 initiatives compostées »).

Réutilisable pour : bonne réponse du quiz, publication lue dans la bibliothèque.
