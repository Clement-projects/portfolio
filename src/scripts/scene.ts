/**
 * La scène « un geste, un billet ».
 * La page défile normalement jusqu'à la scène ; quand elle atteint le haut de l'écran, le défilement se fige
 * et chaque geste (molette, glissé, flèche) fait passer exactement un billet. Une position continue q suit la
 * cible avec un amortissement, et toute la mise en page est calculée à partir de q.
 */
import { $, $$, clamp, reducedMotion } from './util';
import { FlapRow } from './flaps';

interface PanelEtape { id: number; nom: string; flap: string }
type OpenFn = (id: string, opener: HTMLElement | null) => void;

const pad2 = (n: number) => String(n).padStart(2, '0');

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
  let target = 0;
  let q = 0;
  let anim = 0;
  let locked = false;
  let touched = false;
  let sceneOn = false;
  let stageTop = 0;
  let lastY = window.scrollY;
  let suppressUntil = 0;
  let activeShown = -1;
  let dialogOpen = false;
  let express = false;
  let theme = '';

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
    updateSky();
  }

  /* ---------- panneau, réglette, annonces ---------- */
  function showActive(pos: number) {
    activeShown = pos;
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
  }

  function showTarget() {
    const cur = V[target];
    ticks.forEach((b) => {
      const on = Number(b.dataset.go) === cur;
      if (on) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
    if (posLabel) posLabel.textContent = `${pad2(target + 1)}/${pad2(V.length)}`;
    const t = info[cur];
    if (live && t && locked) live.textContent = `Billet ${target + 1} sur ${V.length} : ${t.title}, ${t.year}`;
  }

  /* ---------- déplacements ---------- */
  function tickAnim() {
    const dd = target - q;
    if (Math.abs(dd) < 0.003) {
      q = target;
      anim = 0;
      layout();
      return;
    }
    const v = dd * 0.14;
    q += Math.abs(v) < 0.004 ? Math.sign(dd) * 0.004 : v;
    layout();
    anim = requestAnimationFrame(tickAnim);
  }

  function go(pos: number) {
    target = clamp(Math.round(pos), 0, Math.max(0, V.length - 1));
    if (!touched) {
      touched = true;
      stage!.classList.remove('show-hint');
    }
    showTarget();
    if (reducedMotion() || !sceneOn) {
      q = target;
      layout();
      return;
    }
    if (!anim) anim = requestAnimationFrame(tickAnim);
  }

  function stepBy(dir: number) {
    const t = target + dir;
    if (t < 0) return exitStage(-1);
    if (t > V.length - 1) return exitStage(1);
    go(t);
  }

  /* ---------- entrée et sortie de la scène ---------- */
  const measure = () => { stageTop = stage!.getBoundingClientRect().top + window.scrollY; };

  function lock(atEnd: boolean) {
    locked = true;
    document.documentElement.classList.add('scene-locked');
    window.scrollTo({ top: stageTop, behavior: 'instant' });
    lastY = stageTop;
    gStart = Date.now();
    fired = true;
    lastWheel = Date.now();
    const t = atEnd ? V.length - 1 : 0;
    target = t;
    q = t;
    layout();
    showTarget();
    if (!touched) stage!.classList.add('show-hint');
    setTimeout(() => {
      if (!stage!.contains(document.activeElement)) stage!.focus({ preventScroll: true });
    }, 30);
  }

  function unlock() {
    locked = false;
    document.documentElement.classList.remove('scene-locked');
    stage!.classList.remove('show-hint');
  }

  function exitStage(dir: number) {
    unlock();
    suppressUntil = Date.now() + 700;
    const vh = window.innerHeight;
    const top = dir > 0 ? stageTop + Math.round(vh * 0.6) : Math.max(0, stageTop - Math.round(vh * 0.45));
    setTimeout(() => window.scrollTo({ top, behavior: reducedMotion() ? 'instant' : 'smooth' }), 20);
  }

  /** « Monter à bord », « Le voyage » : aller à la scène et la verrouiller. */
  function enterStage() {
    if (!sceneOn) {
      stage!.scrollIntoView({ behavior: reducedMotion() ? 'instant' : 'smooth' });
      return;
    }
    measure();
    if (Math.abs(window.scrollY - stageTop) < 4) {
      lock(false);
      return;
    }
    // défilement doux jusqu'à la scène, puis verrouillage au premier billet
    suppressUntil = Date.now() + 2500;
    window.scrollTo({ top: stageTop, behavior: reducedMotion() ? 'instant' : 'smooth' });
    let lastPos = -1, still = 0;
    const wait = () => {
      const y = window.scrollY;
      still = Math.abs(y - lastPos) < 0.5 ? still + 1 : 0;
      lastPos = y;
      if (Math.abs(y - stageTop) < 4 || still > 8) { suppressUntil = 0; lock(false); }
      else if (Date.now() < suppressUntil) requestAnimationFrame(wait);
      else suppressUntil = 0;
    };
    requestAnimationFrame(wait);
  }

  function onScroll() {
    const y = window.scrollY;
    const prev = lastY;
    lastY = y;
    if (!sceneOn || dialogOpen) return scheduleSky();
    if (locked) {
      if (Math.abs(y - stageTop) > 4) unlock(); // tabulation vers la suite, ascenseur…
      return scheduleSky();
    }
    if (Date.now() < suppressUntil) return scheduleSky();
    const down = y > prev && prev < stageTop - 2 && y >= stageTop - 2;
    const up = y < prev && prev > stageTop + 2 && y <= stageTop + 2;
    if (down || up) lock(up);
    scheduleSky();
  }

  /* ---------- gestes ---------- */
  let gStart = 0, fired = false, lastWheel = 0, lastAbs = 0, gAcc = 0;
  function onWheel(e: WheelEvent) {
    if (!locked || dialogOpen) return;
    e.preventDefault();
    const now = Date.now();
    const dlt = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? window.innerHeight : 1);
    const adl = Math.abs(dlt);
    const gap = now - lastWheel;
    lastWheel = now;
    const isNew = gap > 180 || (adl > 30 && adl > lastAbs * 1.8 && now - gStart > 260);
    lastAbs = adl;
    if (isNew) { gStart = now; fired = false; gAcc = 0; }
    if (fired) return;
    gAcc += dlt;
    if (Math.abs(gAcc) >= 24) {
      fired = true;
      stepBy(gAcc > 0 ? 1 : -1);
    }
  }

  let ty = 0, tFired = false;
  function onTouchStart(e: TouchEvent) { ty = e.touches[0].clientY; tFired = false; }
  function onTouchMove(e: TouchEvent) {
    if (!locked || dialogOpen) return;
    if (e.cancelable) e.preventDefault();
    if (tFired) return;
    const dy = ty - e.touches[0].clientY;
    if (Math.abs(dy) > 45) {
      tFired = true;
      stepBy(dy > 0 ? 1 : -1);
    }
  }

  function onKey(e: KeyboardEvent) {
    if (!locked || dialogOpen || e.altKey || e.ctrlKey || e.metaKey) return;
    const el = document.activeElement as HTMLElement | null;
    const interactive = !!el && el !== stage && /^(BUTTON|A|INPUT|TEXTAREA|SELECT|SUMMARY)$/.test(el.tagName);
    const k = e.key;
    if (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !interactive && !e.shiftKey)) { e.preventDefault(); stepBy(1); }
    else if (k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && !interactive && e.shiftKey)) { e.preventDefault(); stepBy(-1); }
    else if (k === 'Home') { e.preventDefault(); go(0); }
    else if (k === 'End') { e.preventDefault(); go(V.length - 1); }
  }

  /* ---------- trajet complet / express, filtre par thème ---------- */
  function applyFilter() {
    const curIdx = V[target];
    V = info.map((t, i) => ({ t, i })).filter(({ t }) => (!express || t.express) && (!theme || t.themes.includes(theme))).map(({ i }) => i);
    if (!V.length) V = info.map((_, i) => i);
    info.forEach((t, i) => { t.li.hidden = !V.includes(i); });
    ticks.forEach((b) => { b.hidden = !V.includes(Number(b.dataset.go)); });
    const keep = V.indexOf(curIdx);
    target = keep >= 0 ? keep : 0;
    q = target;
    activeShown = -1;
    layout();
    showTarget();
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
    if (sceneOn && pos !== target) {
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
    if (pos >= 0 && pos !== target) go(pos);
  });
  ticks.forEach((b) => b.addEventListener('click', () => go(V.indexOf(Number(b.dataset.go)))));
  $$('[data-step]', stage).forEach((b) => b.addEventListener('click', () => stepBy(Number(b.dataset.step))));
  $('[data-skip-end]', stage)?.addEventListener('click', (e) => {
    if (!sceneOn) return;
    e.preventDefault();
    if (target < V.length - 1) go(V.length - 1);
    else exitStage(1);
  });
  $$<HTMLAnchorElement>('a[href="#frise"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    enterStage();
  }));

  /* ---------- ciel ---------- */
  let skyQueued = false;
  function updateSky() {
    if (reducedMotion()) { document.documentElement.style.setProperty('--sky', '1'); return; }
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let p: number;
    if (!sceneOn) p = y / max;
    else if (y < stageTop - 2) p = 0.35 * clamp(y / Math.max(1, stageTop), 0, 1);
    else if (y <= stageTop + 2) p = 0.35 + 0.5 * (V.length > 1 ? q / (V.length - 1) : 1);
    else p = 0.85 + 0.15 * clamp((y - stageTop) / Math.max(1, max - stageTop), 0, 1);
    document.documentElement.style.setProperty('--sky', p.toFixed(3));
  }
  function scheduleSky() {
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
        unlock();
        info.forEach(({ li }) => { li.removeAttribute('style'); li.classList.remove('vis', 'front'); li.querySelector('.ticket')!.classList.remove('stacked'); });
      }
    }
    measure();
    activeShown = -1;
    layout();
    if (locked) window.scrollTo({ top: stageTop, behavior: 'instant' });
  }

  let resizeT = 0;
  window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = window.setTimeout(setMode, 120); });
  window.addEventListener('scroll', onScroll, { passive: true });
  stage.addEventListener('wheel', onWheel, { passive: false });
  stage.addEventListener('touchstart', onTouchStart, { passive: true });
  stage.addEventListener('touchmove', onTouchMove, { passive: false });
  document.addEventListener('keydown', onKey);
  window.addEventListener('load', () => { measure(); updateSky(); });
  if (document.fonts) document.fonts.ready.then(() => { measure(); layout(); });

  setMode();
  showTarget();
  updateSky();
  if (location.hash === '#frise') requestAnimationFrame(() => { measure(); window.scrollTo({ top: stageTop, behavior: 'instant' }); lock(false); });

  return {
    visibleIds: () => V.map((i) => info[i].id),
    goToId(id: string) {
      const pos = V.indexOf(info.findIndex((t) => t.id === id));
      if (pos >= 0) go(pos);
    },
    setDialogOpen(open: boolean) { dialogOpen = open; },
    unlockForJump() { if (locked) { unlock(); suppressUntil = Date.now() + 1500; } },
  };
}
