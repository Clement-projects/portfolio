// @ts-check
import { defineConfig } from 'astro/config';

// En ligne, GitHub Actions fournit l'adresse et le chemin de base du site
// (« /portfolio » tant que le dépôt n'est pas renommé, « / » ensuite).
const site = process.env.SITE_URL || 'http://localhost:4321';
const base = process.env.BASE_PATH || '/';

/** Les polices sont chargées par la page : on retire l'@import de bundle.css
 *  pour éviter un chargement en cascade qui ralentirait l'affichage. */
const stripFontImport = {
  name: 'strip-font-import',
  /** @param {string} code @param {string} id */
  transform(code, id) {
    if (id.includes('design-system/components/bundle.css')) {
      return { code: code.replace(/@import url\([^)]*\);?/g, ''), map: null };
    }
  },
};

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  vite: { plugins: [stripFontImport] },
});
