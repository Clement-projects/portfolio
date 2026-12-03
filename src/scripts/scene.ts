/**
 * La scène du voyage.
 * La page défile normalement (molette, pavé tactile, doigt, barre de défilement, clavier). Pendant la traversée
 * de la scène, celle-ci reste épinglée à l'écran et la position de défilement fait avancer les billets :
 * chaque billet occupe une « marche » de défilement, avec un palier où il reste grand ouvert, puis une
 * transition vers le suivant. Une position continue q suit le défilement avec un léger amortissement,
 * et toute la mise en page est calculée à partir de q.
 */
import { $, $$, clamp, reducedMotion } from './util';
import { FlapRow } from './flaps';

interface PanelEtape { id: number; nom: string; flap: string }
type OpenFn = (id: string, opener: HTMLElement | null) => void;

const pad2 = (n: number) => String(n).padStart(2, '0');
/** Palier : sur chaque marche, le billet reste ouvert pendant HOLD (en part de la marche) avant de céder la place. */
const HOLD = 0.4;
const ease = (t: number) => t * t * (3 - 2 * t);

export function initScene(openDialog: OpenFn) {
  const stage = $('#frise');
  if (!stage) return null;
  const list = $('.tickets', stage)!;
  const items = $$('.tk-wrap', list);
  const rail = $('.rail', stage);
  const panel: PanelEtape[] = JSON.parse(stage.dataset.panel ?? '[]');
  const flapsYear = $('[data-flaps="year"]', stage);
  const flapsWord = $('[data-flaps="word"]', stage);
  const flapsMini = $('[data-flaps="mini"]', stage);
  const fYear = flapsYear ? new FlapRow(flapsYear) : null;
  const fWord = flapsWord ? new FlapRow(flapsWord) : null;
  const fMini = flapsMini ? new FlapRow(flapsMini) : null;
  const stations = $$('[data-station]', stage);
  const ticks = $$('[data-go]', stage);
  const posLabel = $('[data-pos]', stage);
  const etapeNo = $('[data-etape-no]', stage);
  const etapeLabel = $('[data-etape-label]', stage);
  const live = $('[data-live]', stage);
  const info = items.map((li) => ({
    li,
    id: li.dataset.id!,
    year: $('.tk-year', li)?.textContent ?? '',
    title: $('.tk-title', li)?.textContent ?? '',
    etape: Number(li.dataset.etape),
    express: li.dataset.express === '1',
    themes: JSON.parse(li.dataset.themes ?? '[]') as string[],
  }));

  /* ---------- état ---------- */
  let V: number[] = info.map((_, i) => i); // billets visibles (trajet, filtre)
  let q = 0; // position affichée (continue)
  let goal = 0; // position voulue par le défilement
  let anim = 0;
  let sceneOn = false;
  let stageTop = 0;
  let STEP = 600; // hauteur de défilement d'un billet
  let activeShown = -1;
  let touched = false; // le visiteur a déjà avancé d'un billet : l'indication disparaît
  let current = 0; // billet devant
  let dialogOpen = false;
  let express = false;
  let theme = '';

  /* ---------- géométrie : hauteur de la scène et correspondance défilement → billet ---------- */
  function measure() {
    const vh = window.innerHeight;
    STEP = Math.round(clamp(vh * 0.62, 340, 640));
    if (sceneOn) stage!.style.height = `${Math.round(vh + (Math.max(1, V.length) - 1 + HOLD / 2 + 0.25) * STEP)}px`;
    else stage!.style.removeProperty('height');
    stageTop = stage!.getBoundingClientRect().top + window.scrollY;
  }

  /** Position de défilement (px depuis le haut de la scène) → position de billet, avec paliers. */
  function posFromScroll(y: number) {
    const raw = clamp((y - stageTop) / STEP, 0, Math.max(0, V.length - 1));
    const n = Math.floor(raw);
    const f = raw - n;
    const h = HOLD / 2;
    const t = f <= h ? 0 : f >= 1 - h ? 1 : ease((f - h) / (1 - HOLD));
    return Math.min(n + t, V.length - 1);
  }
  const scrollOf = (pos: number) => Math.round(stageTop + pos * STEP);

  /* ---------- mise en page à partir de q ---------- */
  function layout() {
    if (!sceneOn) return;
    const narrow = window.innerWidth < 760;
    const H = list.clientHeight;
    const CMP = narrow ? 56 : 82;
    const railH = rail && !narrow ? rail.offsetHeight : 440;
    const room = H - 2 * (CMP + 24);
    const EXP = narrow ? clamp(room, 260, 460) : clamp(Math.min(Math.max(420, Math.min(500, railH + 20)), room), 300, 500);
    const cy = H / 2;
    const top0 = cy - EXP / 2;
    const bot0 = cy + EXP / 2;
    const pileTop = (k: number) => top0 - 12 - CMP - (k - 1) * 11;
    const pileBot = (k: number) => bot0 + 12 + (k - 1) * 11;
    V.forEach((idx, pos) => {
      const li = info[idx].li;
      const d = pos - q;
      const ad = Math.abs(d);
      const sg = d < 0 ? -1 : 1;
      const e = Math.max(0, 1 - ad);
      const h = CMP + (EXP - CMP) * e;
      let top: number;
      if (ad <= 1) top = sg < 0 ? top0 + (pileTop(1) - top0) * ad : (1 - ad) * top0 + ad * pileBot(1);
      else top = sg < 0 ? pileTop(ad) : pileBot(ad);
      const sc = 1 - Math.min(0.2, Math.max(0, ad - 0.2) * 0.04);
      const vis = ad < 6.5;
      const op = vis ? Math.max(0, 1 - Math.max(0, ad - 4.5) * 0.45) : 0;
      const s = li.style;
      s.transform = `translate3d(0,${top.toFixed(1)}px,0) scale(${sc.toFixed(3)})`;
      s.transformOrigin = `50% ${sg < 0 ? '0%' : '100%'}`;
      s.height = `${h.toFixed(1)}px`;
      s.zIndex = String(Math.round(200 - ad * 10));
      s.opacity = op.toFixed(2);
      s.setProperty('--e', e.toFixed(3));
      li.classList.toggle('vis', op > 0.01);
      li.classList.toggle('front', ad < 0.5);
      li.querySelector('.ticket')!.classList.toggle('stacked', e <= 0.5);
    });
    const active = clamp(Math.round(q), 0, V.length - 1);
    if (active !== activeShown) showActive(active);
    if (!touched && q > 0.5) touched = true;
    stage!.classList.toggle('show-hint', !touched && q < 0.05 && inStage());
  }

  /* ---------- panneau, réglette, annonces ---------- */
  let liveT = 0;
  function showActive(pos: number) {
    activeShown = pos;
    current = pos;
    const t = info[V[pos]];
    if (!t) return;
    const ei = Math.max(0, panel.findIndex((p) => p.id === t.etape));
    const et = panel[ei];
    fYear?.set(t.year, 'Année');
    fMini?.set(t.year, 'Année');
    if (et) fWord?.set(et.flap, 'Étape');
    if (etapeNo) etapeNo.textContent = `ÉTAPE ${ei + 1}/${panel.length}`;
    if (etapeLabel && et) etapeLabel.textContent = `ÉTAPE ${ei + 1}/${panel.length} · ${et.flap}`;
    stations.forEach((s, i) => {
      s.classList.toggle('current', i === ei);
      s.classList.toggle('past', i < ei);
    });
    stage!.style.setProperty('--p', String(V.length ? (pos + 1) / V.length : 0));
    ticks.forEach((b) => {
      if (Number(b.dataset.go) === V[pos]) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
    if (posLabel) posLabel.textContent = `${pad2(pos + 1)}/${pad2(V.length)}`;
    // annonce pour les lecteurs d'écran, une fois le billet posé
    clearTimeout(liveT);
    liveT = window.setTimeout(() => {
      if (live && inStage()) live.textContent = `Billet ${pos + 1} sur ${V.length} : ${t.title}, ${t.year}`;
    }, 500);
  }

  const inStage = () => {
    const y = window.scrollY;
    return sceneOn && y >= stageTop - 2 && y <= stageTop + (V.length - 1) * STEP + 2;
  };

  /* ---------- animation : q rattrape la position du défilement ---------- */
  function tick() {
    const dd = goal - q;
    if (Math.abs(dd) < 0.002) {
      q = goal;
      anim = 0;
      layout();
      return;
    }
    q += dd * 0.2;
    layout();
    anim = requestAnimationFrame(tick);
  }

  function follow() {
    if (!sceneOn) return;
    goal = posFromScroll(window.scrollY);
    if (reducedMotion()) { q = goal; layout(); return; }
    if (!anim) anim = requestAnimationFrame(tick);
  }

  /** Amène le billet pos devant, en faisant défiler la page jusqu'à lui. */
  function go(pos: number, smooth = true) {
    pos = clamp(Math.round(pos), 0, Math.max(0, V.length - 1));
    if (!sceneOn) {
      info[V[pos]]?.li.scrollIntoView({ behavior: smooth && !reducedMotion() ? 'smooth' : 'instant', block: 'center' });
      return;
    }
    measure();
    const top = scrollOf(pos);
    if (smooth && !reducedMotion() && !dialogOpen) window.scrollTo({ top, behavior: 'smooth' });
    else {
      window.scrollTo({ top, behavior: 'instant' });
      goal = q = pos;
      layout();
    }
  }

  /* ---------- trajet complet / express, filtre par thème ---------- */
  function applyFilter() {
    const curIdx = V[current];
    V = info.map((t, i) => ({ t, i })).filter(({ t }) => (!express || t.express) && (!theme || t.themes.includes(theme))).map(({ i }) => i);
    if (!V.length) V = info.map((_, i) => i);
    info.forEach((t, i) => { t.li.hidden = !V.includes(i); });
    ticks.forEach((b) => { b.hidden = !V.includes(Number(b.dataset.go)); });
    const keep = V.indexOf(curIdx);
    activeShown = -1;
    measure();
    // on reste sur le même billet s'il fait partie du nouveau trajet, et on ne bouge la page que si l'on est dans la scène
    if (inStage() || window.scrollY > stageTop) go(keep >= 0 ? keep : 0, false);
    else { goal = q = 0; layout(); }
  }

  const seg = $('[data-seg]');
  const segPill = seg ? $('.pill', seg) : null;
  $$<HTMLButtonElement>('[data-trajet]').forEach((b) => b.addEventListener('click', () => {
    express = b.dataset.trajet === 'express';
    $$('[data-trajet]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    if (seg) seg.dataset.mode = express ? 'express' : 'complet';
    if (segPill) { segPill.classList.remove('stretch'); void segPill.offsetWidth; segPill.classList.add('stretch'); }
    applyFilter();
  }));

  const filtToggle = $('[data-filt-toggle]');
  const filters = $('#filtres');
  const filtClear = $('[data-filt-clear]');
  const filtLabel = $('[data-filt-label]');
  filtToggle?.addEventListener('click', () => {
    const open = filtToggle.getAttribute('aria-expanded') !== 'true';
    filtToggle.setAttribute('aria-expanded', String(open));
    if (filters) filters.hidden = !open;
    measure();
  });
  const setTheme = (t: string) => {
    theme = t;
    $$('[data-theme]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.theme === t)));
    if (filtClear) filtClear.hidden = !t;
    if (filtLabel) filtLabel.textContent = t;
    applyFilter();
  };
  $$<HTMLButtonElement>('[data-theme]').forEach((b) => b.addEventListener('click', () => setTheme(theme === b.dataset.theme ? '' : b.dataset.theme!)));
  filtClear?.addEventListener('click', () => setTheme(''));

  /* ---------- clics ---------- */
  list.addEventListener('click', (e) => {
    const li = (e.target as HTMLElement).closest<HTMLElement>('.tk-wrap');
    if (!li) return;
    const pos = V.indexOf(Number(li.dataset.i));
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-open]');
    if (sceneOn && pos !== current) {
      e.preventDefault();
      go(pos);
      return;
    }
    if (btn || sceneOn) openDialog(li.dataset.id!, $('[data-open]', li));
  });
  // au clavier : tabuler vers un billet l'amène devant
  list.addEventListener('focusin', (e) => {
    if (!sceneOn) return;
    const li = (e.target as HTMLElement).closest<HTMLElement>('.tk-wrap');
    if (!li) return;
    const pos = V.indexOf(Number(li.dataset.i));
    if (pos >= 0 && pos !== current) go(pos);
  });
  ticks.forEach((b) => b.addEventListener('click', () => go(V.indexOf(Number(b.dataset.go)))));
  $$('[data-step]', stage).forEach((b) => b.addEventListener('click', () => {
    const dir = Number(b.dataset.step);
    const next = current + dir;
    if (next < 0) window.scrollTo({ top: Math.max(0, stageTop - Math.round(window.innerHeight * 0.6)), behavior: reducedMotion() ? 'instant' : 'smooth' });
    else if (next > V.length - 1) $('#terminus')?.scrollIntoView({ behavior: reducedMotion() ? 'instant' : 'smooth' });
    else go(next);
  }));
  $$<HTMLAnchorElement>('a[href="#frise"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    go(0);
    stage!.focus({ preventScroll: true });
  }));

  /* ---------- ciel ---------- */
  let skyQueued = false;
  function updateSky() {
    if (reducedMotion()) { document.documentElement.style.setProperty('--sky', '1'); return; }
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    document.documentElement.style.setProperty('--sky', clamp(window.scrollY / max, 0, 1).toFixed(3));
  }
  function onScroll() {
    if (!dialogOpen) follow();
    if (skyQueued) return;
    skyQueued = true;
    requestAnimationFrame(() => { skyQueued = false; updateSky(); });
  }

  /* ---------- activation selon la taille de l'écran ---------- */
  function setMode() {
    const want = window.innerHeight >= 520 && window.innerWidth >= 320;
    if (want !== sceneOn) {
      sceneOn = want;
      stage!.classList.toggle('scene-on', want);
      if (!want) {
        info.forEach(({ li }) => { li.removeAttribute('style'); li.classList.remove('vis', 'front'); li.querySelector('.ticket')!.classList.remove('stacked'); });
      }
    }
    measure();
    activeShown = -1;
    goal = q = sceneOn ? posFromScroll(window.scrollY) : 0;
    layout();
  }

  // la largeur seule déclenche un recalcul : sur mobile, la barre d'adresse qui se replie change la hauteur à chaque geste
  let resizeT = 0, lastW = window.innerWidth, lastH = window.innerHeight;
  window.addEventListener('resize', () => {
    const w = window.innerWidth, h = window.innerHeight;
    if (w === lastW && Math.abs(h - lastH) < 120) return;
    lastW = w; lastH = h;
    clearTimeout(resizeT);
    resizeT = window.setTimeout(setMode, 120);
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('load', () => { measure(); follow(); updateSky(); });
  if (document.fonts) document.fonts.ready.then(() => { measure(); follow(); });

  setMode();
  updateSky();
  if (location.hash === '#frise') requestAnimationFrame(() => go(0, false));

  return {
    visibleIds: () => V.map((i) => info[i].id),
    goToId(id: string) {
      const pos = V.indexOf(info.findIndex((t) => t.id === id));
      if (pos >= 0) go(pos, false);
    },
    setDialogOpen(open: boolean) {
      dialogOpen = open;
      if (!open) follow();
    },
  };
}
