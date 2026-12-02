/**
 * Lecture du contenu (content/*.json) : types, valeurs dérivées et avertissements.
 * Aucun texte de contenu n'est écrit ici : tout vient des deux fichiers JSON.
 */
import billetsData from '../../content/billets.json';
import siteData from '../../content/site.json';

export interface Chiffre { valeur: string; libelle: string }
export interface CarteBonus { id: string; titre: string; bulle: string | null; texte: string[] }
export interface Detail {
  contexte: string | null; action: string | null; structurant: string | null;
  differenciant: string | null; aime: string | null; moins_aime: string | null; retenu: string | null;
}
export interface Etape { id: number; nom: string; nom_panneau?: string }
export interface Billet {
  arret: number; id: string; titre: string; libelle_court: string; annee: string; periode: string;
  lieu: string | null; etape: number; themes: string[]; trajet_express: boolean; initiative_billet: boolean;
  terminus: boolean; chiffres: Chiffre[]; lien: string | null; accroche: string | null;
  bulle_initiative: string | null; detail: Detail; cartes_bonus: CarteBonus[];
}

interface SiteJson {
  meta: { titre_page: string; description: string };
  accueil: {
    accroche: string; qui_quoi_ou: string | null; invitation: string | null;
    salutation_personnalisee: string | null; salutation_defaut: string | null;
  };
  terminus: { titre: string; texte: string | null; pourquoi_ce_site: string | null };
  contact: { email: string; linkedin: string | null; formulaire?: string | null; cv_pdf: string | null; photo: string | null };
  pied_de_page: string | null;
  goatcounter: string | null;
  v2: { quiz: unknown; bibliotheque: unknown; en_dehors_du_bureau: unknown };
}

export const site = siteData as unknown as SiteJson;
export const etapes = (billetsData.etapes as Etape[]).slice().sort((a, b) => a.id - b.id);
export const billets = (billetsData.billets as unknown as Billet[]).slice().sort((a, b) => a.arret - b.arret);

/* ---------- avertissements de build (repli propre + signalement) ---------- */
const warnings: string[] = [];
const warn = (m: string) => warnings.push(m);

for (const b of billets) {
  if (!b.titre) warn(`billet ${b.id} : titre manquant`);
  if (!etapes.some((e) => e.id === b.etape)) warn(`billet ${b.id} : étape ${b.etape} introuvable`);
  if (!b.terminus && !b.accroche) warn(`billet ${b.id} : accroche vide (masquée)`);
  b.chiffres = b.chiffres ?? [];
  b.cartes_bonus = b.cartes_bonus ?? [];
  b.themes = b.themes ?? [];
}
export const PANNEAU_MAX = 15;
for (const e of etapes) {
  if (e.nom.length > PANNEAU_MAX && !e.nom_panneau) warn(`étape ${e.id} : nom trop long pour le panneau, ajoutez nom_panneau`);
}
export const initiatives = billets.flatMap((b) => [
  ...(b.initiative_billet ? [{ key: `billet:${b.id}`, billet: b.id }] : []),
  ...b.cartes_bonus.map((c) => ({ key: `carte:${c.id}`, billet: b.id })),
]);
const declared = (billetsData as { nb_initiatives?: number }).nb_initiatives;
if (typeof declared === 'number' && declared !== initiatives.length) {
  warn(`nb_initiatives vaut ${declared} mais ${initiatives.length} initiatives ont été trouvées (le site affiche ${initiatives.length})`);
}
if (!site.contact.email) warn('contact.email manquant : bouton « Me contacter » masqué');

let printed = false;
export function printWarnings() {
  if (printed || !warnings.length) return;
  printed = true;
  for (const w of warnings) console.warn(`[contenu] ${w}`);
}

/* ---------- valeurs dérivées ---------- */
export const etapeOf = (b: Billet) => etapes.find((e) => e.id === b.etape) ?? { id: b.etape, nom: `Étape ${b.etape}` };
export const etapeIndex = (b: Billet) => Math.max(0, etapes.findIndex((e) => e.id === b.etape));
export const nomPanneau = (e: Etape) => (e.nom.length > PANNEAU_MAX && e.nom_panneau ? e.nom_panneau : e.nom).toLocaleUpperCase('fr-FR').slice(0, PANNEAU_MAX);
export const pad2 = (n: number) => String(n).padStart(2, '0');
export const initiativeKeys = (b: Billet) => initiatives.filter((i) => i.billet === b.id).map((i) => i.key);

/** Trajet « DÉPART → ARRIVÉE » tiré de la période. */
export function route(b: Billet) {
  const years = b.periode.match(/\d{4}/g) ?? [];
  const dep = years[0] ?? b.annee;
  const arr = /aujourd/i.test(b.periode) ? 'Auj.' : years[1] ?? dep;
  return { dep, arr };
}

/** Classe et thèmes du billet déplié. */
export function classe(b: Billet) {
  const themes = b.themes.filter((t) => t !== 'Initiative');
  if (b.initiative_billet) return { classe: '✦ Initiative', autres: themes };
  return { classe: themes[0] ?? 'Parcours', autres: themes.slice(1) };
}

const ORDRE_THEMES = ['Initiative', 'Pro', 'Entrepreneuriat', 'Stratégie', 'Climat & ESG', 'Data & IA', 'Projet perso', 'Formation', 'Vie'];
export const themes = Array.from(new Set(billets.flatMap((b) => b.themes))).sort((a, b) => {
  const ia = ORDRE_THEMES.indexOf(a), ib = ORDRE_THEMES.indexOf(b);
  return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b, 'fr');
});

export const RUBRIQUES: { key: keyof Detail; titre: string }[] = [
  { key: 'contexte', titre: 'Le contexte' },
  { key: 'action', titre: 'Ce que j’ai fait' },
  { key: 'structurant', titre: 'Ce qui a été structurant' },
  { key: 'differenciant', titre: 'Ce qui m’a différencié' },
  { key: 'aime', titre: 'Ce que j’ai aimé' },
  { key: 'moins_aime', titre: 'Ce que j’ai moins aimé' },
];

/** Chemin public d'un fichier, avec le chemin de base du site. */
export function withBase(path: string) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}

/** Nom et sous-titre, tirés de meta.titre_page (« Nom · sous-titre »). */
export const nom = site.meta.titre_page.split(' · ')[0];
export const sousTitre = site.meta.titre_page.split(' · ').slice(1).join(' · ');
