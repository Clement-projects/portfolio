/** Panneau à clapets : chaque clapet bascule directement vers le bon caractère
 *  (190 ms par bascule, cascade de 45 ms de gauche à droite). */
import { reducedMotion } from './util';

const STAGGER = 45;

export class FlapRow {
  private tiles: HTMLElement[];
  private text: HTMLElement | null;
  private current: string[];
  private timers: number[] = [];
  private len: number;

  constructor(root: HTMLElement) {
    this.tiles = Array.from(root.querySelectorAll<HTMLElement>('.sf'));
    this.text = root.querySelector('[data-flaps-text]');
    this.len = this.tiles.length;
    this.current = this.tiles.map((t) => t.querySelector('.sf-g')?.textContent ?? ' ');
  }

  set(value: string, label?: string) {
    const target = (value + ' '.repeat(this.len)).slice(0, this.len).split('');
    if (this.text && label !== undefined) this.text.textContent = `${label} ${value.trim()}`;
    this.timers.forEach(clearTimeout);
    this.timers = [];
    const rm = reducedMotion();
    let step = 0;
    target.forEach((ch, i) => {
      if (this.current[i] === ch) return;
      const run = () => this.flip(i, ch, rm);
      if (rm) run();
      else this.timers.push(window.setTimeout(run, step++ * STAGGER));
    });
  }

  private flip(i: number, ch: string, rm: boolean) {
    const tile = this.tiles[i];
    const old = this.current[i];
    this.current[i] = ch;
    const [top, bottom, fold, fall] = Array.from(tile.querySelectorAll<HTMLElement>('.sf-g'));
    top.textContent = ch;   // moitié haute fixe : le nouveau caractère, révélé quand le volet tombe
    fold.textContent = old; // volet haut qui tombe : l'ancien caractère
    fall.textContent = ch;  // volet bas qui se pose : le nouveau caractère
    if (rm) {
      bottom.textContent = ch;
      return;
    }
    bottom.textContent = old; // moitié basse fixe : encore l'ancien, recouvert par le volet qui se pose
    tile.classList.remove('flip');
    void tile.offsetWidth;
    tile.classList.add('flip');
    window.setTimeout(() => {
      if (this.current[i] === ch) bottom.textContent = ch;
      tile.classList.remove('flip');
    }, 200);
  }
}
