// D'une page à l'autre sans recharger. Depuis le coffre et vers lui, les anneaux voyagent ; entre deux pages, on les traverse ; un projet s'ouvre depuis son image.
import * as traversee from './traversee.js';
import * as image from './ouvreImage.js';
// Sans JavaScript, les liens restent des liens ordinaires. En mouvement réduit, la page change sans animation.
const $ = (s, r = document) => r.querySelector(s);
const html = document.documentElement;
const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const attend = (ms) => new Promise((r) => setTimeout(r, ms));
const SVG = 'http://www.w3.org/2000/svg';

// L'accueil remplit ces deux fonctions quand son coffre 3D est prêt.
export const scene = { depart: null, arrivee: null };
let bague = null, pose = () => {}, passage = 0;
export const surPose = (f) => { pose = f; };

const cadre = (svg) => { const r = svg.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, t: r.width }; };
const visible = (c) => c.y + c.t / 2 > 90 && c.y - c.t / 2 < innerHeight;
const allume = (i) => [...bague.children].forEach((g, j) => g.classList.toggle('vif', j === i));
const place = (c) => { Object.assign(bague.style, { left: `${c.x - c.t / 2}px`, top: `${c.y - c.t / 2}px`, width: `${c.t}px`, height: `${c.t}px` }); };

function creer(c, i) {
  bague = document.createElementNS(SVG, 'svg');
  bague.setAttribute('viewBox', '0 0 400 400'); bague.setAttribute('class', 'bague'); bague.setAttribute('aria-hidden', 'true');
  for (const [k, r] of [190, 158, 128, 100, 74].entries()) {
    const g = document.createElementNS(SVG, 'g');
    for (const [rayon, trait, pointille] of [[r, .7], [r - 5, k % 2 ? 5 : 3.4, k % 2 ? '.6 3.2' : '.5 6'], [r - 24, .5]]) {
      const o = document.createElementNS(SVG, 'circle');
      o.setAttribute('cx', 200); o.setAttribute('cy', 200); o.setAttribute('r', rayon); o.setAttribute('stroke-width', trait);
      if (pointille) o.setAttribute('stroke-dasharray', pointille);
      g.append(o);
    }
    bague.append(g);
  }
  place(c); allume(i); html.append(bague); // hors de <body>, qui sera remplacé
}
function range() {
  bague?.remove(); bague = null;
  document.querySelectorAll('.arc').forEach((a) => { a.style.opacity = ''; });
}

// La place d'une page dans le menu dit si l'on avance ou si l'on revient. Une fiche est juste derrière la liste des projets.
function rang(chemin) {
  const i = [...document.querySelectorAll('#menu a')].findIndex((a) => chemin.startsWith(a.pathname));
  return i < 0 ? 9 : i + (chemin.startsWith('/projets/') && chemin !== '/projets/' ? .5 : 0);
}
let mode = '', sens = 1;

// Au clic, avant que quoi que ce soit ne bouge : d'où part-on ?
function preparer(e) {
  passage++; range(); html.classList.remove('arrive', 'voyage', 'image');
  if (calme()) { mode = 'calme'; return null; }
  const menu = $('.tete.ouvert .cadran svg'), suite = e.sourceElement?.closest?.('.a-suivre')?.querySelector('.arc svg');
  const svg = [menu, suite, $('.ouverture .arc svg')].find((s) => s?.checkVisibility() && visible(cadre(s)));
  const de = svg && { ...cadre(svg), i: [...svg.children].findIndex((g) => g.classList.contains('vif')), svg, menu: svg === menu };
  if (image.saisir(e)) mode = 'image';
  else if (scene.depart) mode = 'coffre';
  else if (e.to.pathname === '/') mode = 'retour';
  else {
    mode = 'traversee';
    const ecart = rang(e.to.pathname) - rang(e.from.pathname);
    sens = Math.sign(ecart) || (e.direction === 'back' ? -1 : 1);
  }
  if (mode !== 'traversee') traversee.arreter();
  return de || null;
}
async function partir(e, de) {
  if (mode === 'calme') return;
  let duree = 200;
  if (scene.depart) {
    const d = await scene.depart(e.to);
    if (mode === 'coffre' && d) { creer(d, d.i); duree = 480; }
    else if (mode === 'coffre') { mode = 'traversee'; sens = 1; } // l'accueil était déjà défilé : pas de coffre à ouvrir
  }
  if (mode === 'traversee') { traversee.partir({ de, vif: de?.i, sens }); if (de) de.svg.parentElement.style.opacity = 0; }
  else if (mode === 'retour' && de) { creer(de, de.i); de.svg.parentElement.style.opacity = 0; }
  html.style.setProperty('--sortie-duree', de?.menu ? '0ms' : `${duree}ms`); html.classList.add('part');
  await attend(mode === 'traversee' ? 340 : duree);
}

function arriver() {
  if (mode === 'calme') return;
  const moi = passage;
  html.dataset.sens = mode === 'traversee' ? (sens > 0 ? 'avance' : 'recule') : '';
  html.classList.add('arrive'); setTimeout(() => { if (moi === passage) html.classList.remove('arrive'); }, 1100);
  if (mode === 'image') { image.poser(); return; }
  if (mode === 'traversee') { traverser(moi); return; }
  if (!bague) return;
  const b = bague, svg = $('.ouverture .arc svg'), but = svg ? cadre(svg) : scene.arrivee?.();
  const efface = (ms) => b.animate({ opacity: [1, 0] }, { duration: ms, fill: 'forwards', easing: 'ease-out' }).finished.then(() => { if (b === bague) bague = null; b.remove(); }, () => {});
  if (!but || (svg && !visible(but))) { efface(320); return; }
  const arc = svg?.closest('.arc'), de = b.getBoundingClientRect();
  html.classList.add('voyage');
  if (arc) arc.style.opacity = 0;
  allume(svg ? Number(document.body.dataset.anneau) : -1); place(but);
  const reglage = { duration: 950, easing: 'cubic-bezier(.45,0,.12,1)' };
  [...b.children].forEach((g, k) => g.animate({ rotate: [`${k % 2 ? 95 - k * 12 : k * 12 - 95}deg`, '0deg'] }, reglage));
  b.animate({ transform: [`translate(${de.left + de.width / 2 - but.x}px,${de.top + de.height / 2 - but.y}px) scale(${de.width / but.t})`, 'none'] }, reglage).finished.then(() => {
    if (moi !== passage) return;
    pose();
    if (arc) rallume(arc);
    efface(260).then(() => html.classList.remove('voyage'));
  }, () => {});
}
const rallume = (arc) => { arc.style.opacity = ''; arc.animate({ opacity: [0, getComputedStyle(arc).opacity] }, 260); };
function traverser(moi) {
  const svg = $('.ouverture .arc svg'), arc = svg?.closest('.arc'), la = svg && visible(cadre(svg));
  if (la) { html.classList.add('voyage'); arc.style.opacity = 0; }
  traversee.arriver({ vers: la ? () => cadre(svg) : null, vif: Number(document.body.dataset.anneau), sens, pose: () => {
    if (moi !== passage) return;
    if (la) { pose(); rallume(arc); }
    html.classList.remove('voyage');
  } });
}

document.addEventListener('astro:before-preparation', (e) => {
  const charger = e.loader, de = preparer(e);
  e.loader = async () => { await Promise.all([charger(), partir(e, de)]); };
});
// Le navigateur abandonne son propre fondu si la fenêtre change de taille. Le site ne s'en sert pas : rien à signaler.
document.addEventListener('astro:before-swap', (e) => { e.viewTransition?.ready?.catch(() => {}); });
// Les autres scripts préparent d'abord leur page, puis l'anneau y arrive.
document.addEventListener('astro:after-swap', () => { html.classList.add('js'); queueMicrotask(arriver); });
addEventListener('pageshow', (e) => { if (e.persisted) { range(); traversee.arreter(); image.ranger(); html.classList.remove('part', 'arrive', 'voyage', 'image'); } });

// À chaque page : maintenant, puis après chaque changement.
export function chaquePage(f) { f(); document.addEventListener('astro:after-swap', f); }
