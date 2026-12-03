# Segmented

Sélecteur à deux ou trois options exclusives, en verre, avec une pastille blanche qui glisse : sert au choix « Trajet complet / Trajet express ».

- Chaque option est un `button` avec `aria-pressed`. Le groupe a `role="group"` et un `aria-label`.
- La pastille `.pill` glisse en 300ms (`ease-io`), avec une ombre `shadow-pill` et un filet `line` en inset.
- Le compteur `.n` en mono indique le nombre de billets.
- Option active en `ink`, inactives en `muted`. Pas de terracotta.

Le consommateur fournit les options, le compteur et la mise à jour de la liste. Pour plus de trois options, utilisez des `Chip`.
