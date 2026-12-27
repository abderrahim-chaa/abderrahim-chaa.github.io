// D'une page à l'autre sans recharger : l'anneau quitte le coffre (ou le bloc « À suivre ») et se pose en haut de la page.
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

async function partir(e) {
  passage++; range(); html.classList.remove('arrive');
  if (calme()) return;
  let c = null, i = -1, duree = 200;
  if (scene.depart) { const d = await scene.depart(e.to); if (d) { c = d; i = d.i; duree = 480; } }
  else {
    const svg = e.sourceElement?.closest?.('.a-suivre')?.querySelector('.arc svg') || $('.ouverture .arc svg');
    if (svg && visible(cadre(svg))) { c = cadre(svg); i = [...svg.children].findIndex((g) => g.classList.contains('vif')); svg.closest('.arc').style.opacity = 0; }
  }
  if (c) creer(c, i);
  html.style.setProperty('--sortie-duree', `${duree}ms`); html.classList.add('part');
  await attend(duree);
}

function arriver() {
  if (calme()) return;
  const moi = passage;
  html.classList.add('arrive'); setTimeout(() => { if (moi === passage) html.classList.remove('arrive'); }, 1100);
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
    if (arc) { arc.style.opacity = ''; arc.animate({ opacity: [0, getComputedStyle(arc).opacity] }, 260); }
    efface(260).then(() => html.classList.remove('voyage'));
  }, () => {});
}

document.addEventListener('astro:before-preparation', (e) => {
  const charger = e.loader;
  e.loader = async () => { await Promise.all([charger(), partir(e)]); };
});
// Les autres scripts préparent d'abord leur page, puis l'anneau y arrive.
document.addEventListener('astro:after-swap', () => { html.classList.add('js'); queueMicrotask(arriver); });
addEventListener('pageshow', (e) => { if (e.persisted) { range(); html.classList.remove('part', 'arrive', 'voyage'); } });

// À chaque page : maintenant, puis après chaque changement.
export function chaquePage(f) { f(); document.addEventListener('astro:after-swap', f); }
