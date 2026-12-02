/** Image d'aperçu (1200 × 630) générée au build à partir de l'accroche : LinkedIn, mails, messageries. */
import type { APIRoute } from 'astro';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { billets, nom, site, sousTitre } from '../lib/content';

const font = (p: string) => readFile(join(process.cwd(), 'node_modules/@fontsource', p));
type El = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, ...children: (El | string)[]): El =>
  ({ type, props: { style, children: children.length === 1 ? children[0] : children } });
// Flèche et losange dessinés (absents du jeu de caractères des polices embarquées)
const arrow = (size: number, color: string): El => ({ type: 'svg', props: { width: size * 1.6, height: size, viewBox: '0 0 32 20', fill: 'none', stroke: color, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', style: { margin: '0 10px' }, children: { type: 'path', props: { d: 'M2 10h27M21 3l8 7-8 7' } } } });
const star = (size: number, color: string): El => ({ type: 'svg', props: { width: size, height: size, viewBox: '0 0 20 20', style: {}, children: { type: 'path', props: { d: 'M10 0C11 6 14 9 20 10C14 11 11 14 10 20C9 14 6 11 0 10C6 9 9 6 10 0Z', fill: color } } } });

export const GET: APIRoute = async () => {
  const [title, title5, mono] = await Promise.all([
    font('ibm-plex-sans-condensed/files/ibm-plex-sans-condensed-latin-600-normal.woff'),
    font('ibm-plex-sans-condensed/files/ibm-plex-sans-condensed-latin-500-normal.woff'),
    font('ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff'),
  ]);
  const first = billets[0]?.annee ?? '';
  const lbl = { fontFamily: 'Mono', fontSize: 20, letterSpacing: 3, color: '#76625A' };
  const tree = h('div', {
    width: 1200, height: 630, display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    padding: '64px 72px', backgroundImage: 'linear-gradient(180deg,#F7D7C0 0%,#F6E3D3 38%,#F2EAE1 72%,#EAD6C2 100%)',
    fontFamily: 'Title', color: '#2A1D17',
  },
    h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
      h('div', { ...lbl, display: 'flex', alignItems: 'center', color: '#2A1D17' }, 'DÉPARTS', arrow(16, '#2A1D17'), 'MARSEILLE'),
      h('div', { display: 'flex', alignItems: 'center', gap: 14, padding: '10px 18px', borderRadius: 10, border: '2px dashed rgba(42,29,23,0.25)', background: '#FFFBF4' },
        h('div', { ...lbl, display: 'flex' }, 'DÉPART'),
        h('div', { fontFamily: 'Mono', fontSize: 30, display: 'flex', alignItems: 'center' }, first, arrow(20, '#2A1D17'), 'MARSEILLE')),
    ),
    h('div', { display: 'flex', fontSize: 74, lineHeight: 1.05, letterSpacing: -1, maxWidth: 1000 }, site.accueil.accroche),
    h('div', { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' },
      h('div', { display: 'flex', flexDirection: 'column', gap: 6 },
        h('div', { display: 'flex', fontSize: 40 }, nom),
        h('div', { display: 'flex', fontFamily: 'Title5', fontSize: 26, color: '#665650' }, sousTitre)),
      h('div', { display: 'flex', width: 120, height: 120, borderRadius: 60, border: '4px solid #A84B2A', color: '#A84B2A', alignItems: 'center', justifyContent: 'center', transform: 'rotate(-12deg)', fontFamily: 'Mono', fontSize: 15, letterSpacing: 2, textAlign: 'center', flexDirection: 'column' },
        h('div', { display: 'flex', marginBottom: 6 }, 'COMPOSTÉ'), star(22, '#A84B2A'))),
  );
  const svg = await satori(tree as never, {
    width: 1200, height: 630,
    fonts: [
      { name: 'Title', data: title, weight: 600, style: 'normal' },
      { name: 'Title5', data: title5, weight: 500, style: 'normal' },
      { name: 'Mono', data: mono, weight: 500, style: 'normal' },
    ],
  });
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
