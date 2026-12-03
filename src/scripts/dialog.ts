/** Le billet déplié : fenêtre modale native (<dialog>), focus piégé puis rendu au billet d'origine. */
import { $, $$, reducedMotion } from './util';
import { compost } from './compost';

interface SceneApi {
  visibleIds(): string[];
  goToId(id: string): void;
  setDialogOpen(open: boolean): void;
}

export function initDialogs(getScene: () => SceneApi | null) {
  let current: HTMLDialogElement | null = null;
  let opener: HTMLElement | null = null;
  const html = document.documentElement;

  function open(id: string, from: HTMLElement | null) {
    const d = $<HTMLDialogElement>(`[data-dialog="${CSS.escape(id)}"]`);
    if (!d) return;
    if (current && current !== d) current.close();
    if (from) opener = from;
    current = d;
    html.classList.add('dialog-open');
    getScene()?.setDialogOpen(true);
    if (!d.open) d.showModal();
    d.scrollTop = 0;
    $<HTMLElement>('[data-close]', d)?.focus({ preventScroll: true });
    const key = d.dataset.compostOnOpen;
    if (key) window.setTimeout(() => compost(key), reducedMotion() ? 0 : 350);
  }

  function finish() {
    current = null;
    html.classList.remove('dialog-open');
    getScene()?.setDialogOpen(false);
  }

  function close(returnFocus = true) {
    const d = current;
    if (!d) return;
    d.close();
    finish();
    if (returnFocus && opener && document.contains(opener)) opener.focus({ preventScroll: true });
  }

  for (const d of $$<HTMLDialogElement>('dialog[data-dialog]')) {
    d.addEventListener('close', () => { if (current === d) finish(); });
    d.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    // clic sur le voile (en dehors du billet)
    d.addEventListener('click', (e) => { if (e.target === d) close(); });
    // le focus reste dans la fenêtre : Tab boucle du dernier élément au premier
    d.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const f = $$('button, a[href], summary, input, textarea', d).filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || !d.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !d.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    });
    $$('[data-close]', d).forEach((b) => b.addEventListener('click', () => close()));
    $$('[data-dialog-step]', d).forEach((b) => b.addEventListener('click', () => {
      const ids = getScene()?.visibleIds() ?? $$('dialog[data-dialog]').map((x) => x.dataset.dialog!);
      const i = ids.indexOf(d.dataset.dialog!);
      const next = ids[(i + Number(b.dataset.dialogStep) + ids.length) % ids.length];
      if (!next) return;
      getScene()?.goToId(next);
      const nextOpener = $<HTMLElement>(`.tk-wrap[data-id="${CSS.escape(next)}"] [data-open]`);
      open(next, nextOpener);
    }));
    // « n initiatives cachées dans ce billet » : descend jusqu'aux cartes et fait briller celles à composter
    $$<HTMLAnchorElement>('[data-jump]', d).forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      const sec = document.getElementById(a.dataset.jump!)?.closest<HTMLElement>('.tkd-bonus');
      if (!sec) return;
      sec.scrollIntoView({ behavior: reducedMotion() ? 'instant' : 'smooth', block: 'start' });
      $<HTMLElement>('.tkd-bonus-t', sec)?.focus({ preventScroll: true });
      sec.classList.remove('glint');
      void sec.offsetWidth;
      sec.classList.add('glint');
    }));
    $$<HTMLAnchorElement>('[data-close-to]', d).forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      close(false);
      const target = document.getElementById(a.dataset.closeTo!);
      target?.scrollIntoView({ behavior: reducedMotion() ? 'instant' : 'smooth' });
      target?.focus({ preventScroll: true });
    }));
  }

  return { open };
}
