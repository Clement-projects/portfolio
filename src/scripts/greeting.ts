/** « ?pour=Enercoop » → « Bonjour l'équipe Enercoop ». La valeur est nettoyée, limitée à 40 caractères
 *  et insérée comme texte (jamais comme HTML). */
import { $ } from './util';

export function cleanCompany(raw: string) {
  return raw
    .normalize('NFC')
    .replace(/[^\p{L}\p{N} &'’.\-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40)
    .trim();
}

export function initGreeting() {
  const el = $('[data-greet]');
  if (!el) return;
  const template = el.dataset.template;
  let raw: string | null = null;
  try { raw = new URLSearchParams(window.location.search).get('pour'); } catch { raw = null; }
  if (!raw || !template) return;
  const name = cleanCompany(raw);
  if (!name) return;
  el.textContent = template.replace('{entreprise}', name);
  el.hidden = false;
}
