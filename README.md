# Portfolio de Clément Schuler

Site-CV d'une page, en forme de voyage en train. Construit avec [Astro](https://astro.build) (site statique) et mis en ligne automatiquement sur GitHub Pages.

## Modifier le contenu

Tous les textes sont dans deux fichiers. Aucun texte n'est écrit dans le code.

- `content/billets.json` : les étapes et les billets (accroche, chiffres, rubriques, cartes bonus…).
- `content/site.json` : l'accueil, le terminus, les coordonnées, le pied de page.

Un champ à `null` ne s'affiche pas. Pour modifier un texte directement sur GitHub : ouvrez le fichier, cliquez sur le crayon, modifiez, puis « Commit changes » sur la branche `main`. Le site se met à jour tout seul en 1 à 2 minutes.

Champs utiles de `site.json > contact` :

| Champ | Effet |
|---|---|
| `email` | Boutons « Me contacter » (mailto). |
| `linkedin` | Bouton « LinkedIn » (masqué si `null`). |
| `cv_pdf` | Bouton « CV PDF ». Le fichier doit être dans `assets/`. **Version publique, sans numéro de téléphone.** |
| `photo` | Photo de l'accueil (dans `assets/`). Un monogramme la remplace si `null`. |
| `formulaire` | Adresse d'un service d'envoi (par exemple Formspree, voir plus bas). Si `null`, le formulaire « Proposer un échange » ouvre la messagerie du visiteur avec le message prêt. |

Autres réglages : `goatcounter` (code du compteur de visites GoatCounter, ou `null`), `v2` (quiz, bibliothèque, en dehors du bureau : rien ne s'affiche tant que c'est `null`).

### Recevoir les demandes du formulaire sans messagerie

1. Créez un compte gratuit sur [formspree.io](https://formspree.io) et un formulaire.
2. Copiez son adresse (du type `https://formspree.io/f/abcdwxyz`) dans `site.json > contact.formulaire`.

Les demandes arrivent alors directement dans votre boîte mail, sans que le visiteur quitte le site.

## Lien personnalisé

Ajoutez `?pour=NomDeLEntreprise` à l'adresse du site : l'accueil affiche « Bonjour l'équipe NomDeLEntreprise ».

## Travailler sur le site en local

Il faut [Node.js](https://nodejs.org) 22 ou plus.

```bash
npm install
```

```bash
npm run dev
```

Puis ouvrez <http://localhost:4321>. Pour vérifier la version finale : `npm run build` puis `npm run preview`.

## Mise en ligne

Chaque mise à jour de la branche `main` déclenche `.github/workflows/deploy.yml`, qui construit le site et le publie sur GitHub Pages. Réglage à faire une seule fois : **Settings → Pages → Source : GitHub Actions**.

## Organisation

| Dossier | Contenu |
|---|---|
| `content/` | Le contenu (textes) du site. |
| `assets/` | Photo et CV public. |
| `design-system/` | Couleurs, polices, composants : la source de vérité visuelle. |
| `reference/` | Le prototype validé et le prompt d'origine. |
| `src/` | Le code du site (pages, composants, styles, scripts). |
| `SPEC.md` | La spécification complète. |
| `CLAUDE.md` | Les consignes de travail pour Claude Code. |
