/** Initiatives compostées : mémorisées dans le navigateur (localStorage), affichées partout. */
import { $$, toast } from './util';

const KEY = 'portfolio-cs:composte';
const ALL_KEY = 'portfolio-cs:tout-trouve';
const store = {
  get(k: string) {
    try { return window.localStorage.getItem(k); } catch { return null; }
  },
  set(k: string, v: string) {
    try { window.localStorage.setItem(k, v); } catch { /* navigation privée : la progression n'est pas gardée */ }
  },
};

/** Toutes les initiatives existantes, lues dans la page (cartes bonus + billets-initiatives). */
const allKeys = new Set<string>([
  ...$$('[data-compost]').map((e) => e.dataset.compost!),
  ...$$('[data-compost-on-open]').map((e) => e.dataset.compostOnOpen!),
]);
const total = allKeys.size;

let done = new Set<string>();
try {
  const raw: unknown = JSON.parse(store.get(KEY) ?? '[]');
  if (Array.isArray(raw)) done = new Set(raw.filter((k): k is string => typeof k === 'string' && allKeys.has(k)));
} catch { /* valeur illisible : on repart de zéro */ }

const listeners: (() => void)[] = [];
export const onCompost = (fn: () => void) => listeners.push(fn);
export const isDone = (k: string) => done.has(k);
export const counts = () => ({ n: done.size, total });

function render(fresh?: string) {
  for (const slot of $$('[data-stamp]')) {
    const keys = slot.dataset.stamp!.split(' ');
    const all = keys.every((k) => done.has(k));
    slot.classList.toggle('fresh', !!fresh && all && keys.includes(fresh));
    slot.classList.toggle('is-done', all);
  }
  for (const card of $$('[data-compost]')) {
    card.classList.toggle('is-done', done.has(card.dataset.compost!));
    card.classList.toggle('stamped', card.dataset.compost === fresh); // le tampon s'imprime sur la carte qu'on vient d'ouvrir
  }
  for (const c of $$('[data-count]')) c.textContent = String(done.size);
  const cells = $$('.cube span');
  const on = total ? Math.round((done.size * cells.length) / total) : 0;
  cells.forEach((c, i) => c.classList.toggle('on', i < on));
  listeners.forEach((fn) => fn());
}

export function compost(key: string) {
  if (!allKeys.has(key) || done.has(key)) return;
  done.add(key);
  store.set(KEY, JSON.stringify([...done]));
  render(key);
  if (done.size === total && !store.get(ALL_KEY)) {
    store.set(ALL_KEY, '1');
    toast(`✦ Bravo, les ${total} initiatives sont compostées. Le cube est complet : on en parle autour d’un café ?`);
  } else {
    toast(`✦ Initiative compostée · ${done.size} / ${total}`);
  }
}

export function initCompost() {
  render();
  for (const card of $$<HTMLDetailsElement>('details[data-compost]')) {
    card.addEventListener('toggle', () => {
      if (card.open) compost(card.dataset.compost!);
    });
  }
}
