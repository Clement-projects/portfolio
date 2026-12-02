export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel));
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const rmq = window.matchMedia('(prefers-reduced-motion: reduce)');
export const reducedMotion = () => rmq.matches;

let toastTimer = 0;
export function toast(message: string) {
  const el = $('[data-toast]');
  if (!el) return;
  el.textContent = message;
  el.classList.remove('show');
  try { if (el.matches(':popover-open')) el.hidePopover(); el.showPopover(); } catch { /* sans popover : affichage simple */ }
  void el.offsetWidth;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.classList.remove('show');
    el.textContent = '';
    try { el.hidePopover(); } catch { /* rien */ }
  }, 3300);
}
