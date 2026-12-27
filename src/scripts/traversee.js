// D'une page intérieure à l'autre, on passe à travers les anneaux : les anciens défilent autour de nous, les suivants arrivent du fond.
// En arrière dans le menu, le mouvement s'inverse. Une seule toile, dessinée le temps du passage puis retirée.
const RAYONS = [190, 158, 128, 100, 74], TOUR = Math.PI * 2;
const ACIER = '#2f3b47', AMBRE = '#C99B5E';
let toile = null, large = 0, haut = 0, x, anneaux = [], lueur = null, tic = 0, but = null, fin = null;
const mel = (a, b, u) => a + (b - a) * u;
const file = (u) => u ** 2.3;            // on accélère vers l'anneau
const pose = (u) => 1 - (1 - u) ** 2.8;  // on ralentit en arrivant

function ouvrir() {
  if (toile) return;
  const d = Math.min(devicePixelRatio || 1, 2);
  toile = document.createElement('canvas'); toile.className = 'traversee'; toile.setAttribute('aria-hidden', 'true');
  large = innerWidth; haut = innerHeight;
  toile.width = large * d; toile.height = haut * d; toile.style.height = `${haut}px`;
  x = toile.getContext('2d'); x.scale(d, d);
  document.documentElement.append(toile); // hors de <body>, qui sera remplacé
  tic = requestAnimationFrame(image);
}
export function arreter() { cancelAnimationFrame(tic); toile?.remove(); toile = null; anneaux = []; lueur = but = fin = null; }
export const enCours = () => !!toile;
const milieu = () => ({ x: innerWidth / 2, y: innerHeight * .52 });

function tracer(a, maintenant) {
  const u = Math.min(1, Math.max(0, (maintenant - a.t0) / a.d));
  if (a.neuf && !u) return;
  if (a.neuf && but) { const b = but(); if (b) a.b = b; } // la page peut défiler pendant l'arrivée
  const v = a.neuf ? pose(u) : file(u), t = Math.exp(mel(Math.log(a.a.t), Math.log(a.b.t), v));
  a.ici = { x: mel(a.a.x, a.b.x, v), y: mel(a.a.y, a.b.y, v), t }; a.u = u;
  const s = t / 400, r = RAYONS[a.k];
  x.globalAlpha = a.neuf ? Math.min(1, u * 5) : 1 - Math.max(0, (u - .6) / .4);
  if (x.globalAlpha <= 0) return;
  x.save(); x.translate(a.ici.x, a.ici.y); x.rotate(a.tour * (a.neuf ? 1 - v : v));
  x.strokeStyle = a.vif ? AMBRE : ACIER;
  for (const [rayon, trait, tirets] of [[r, .7], [r - 5, a.k % 2 ? 5 : 3.4, a.k % 2 ? [.6, 3.2] : [.5, 6]], [r - 24, .5]]) {
    x.lineWidth = tirets ? trait * s : Math.min(1.8, trait * s);
    x.setLineDash(tirets ? tirets.map((n) => n * s) : []);
    x.beginPath(); x.arc(0, 0, rayon * s, 0, TOUR); x.stroke();
  }
  x.restore();
}
function image(maintenant) {
  x.clearRect(0, 0, large, haut);
  if (lueur) {
    const u = (maintenant - lueur) / 900;
    if (u >= 1) lueur = null;
    else if (u > 0) {
      const m = milieu(), r = Math.max(innerWidth, innerHeight) * mel(.12, .5, u), g = x.createRadialGradient(m.x, m.y, 0, m.x, m.y, r), f = Math.sin(u * Math.PI);
      g.addColorStop(0, `rgb(201 155 94 / ${(.2 * f).toFixed(3)})`); g.addColorStop(.4, `rgb(201 155 94 / ${(.07 * f).toFixed(3)})`); g.addColorStop(1, 'rgb(201 155 94 / 0)');
      x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, 0, large, haut);
    }
  }
  for (const a of anneaux) tracer(a, maintenant);
  anneaux = anneaux.filter((a) => a.neuf || a.u < 1);
  if (fin && !lueur && anneaux.every((a) => a.neuf && a.u === 1)) {
    const f = fin, t = toile; toile = null; anneaux = []; but = fin = null;
    f(); t.animate({ opacity: [1, 0] }, { duration: 240, fill: 'forwards' }).finished.finally(() => t.remove());
    return;
  }
  tic = requestAnimationFrame(image);
}

// On quitte une page. « de » : la place de ses anneaux, si on les voyait. Un passage interrompu repart de là où il en est.
export function partir({ de, vif, sens }) {
  const t = performance.now(), m = milieu(), loin = Math.max(innerWidth, innerHeight) * 5.5;
  fin = but = null; ouvrir();
  const avant = anneaux.filter((a) => a.neuf && a.ici).map((a) => ({ k: a.k, vif: a.vif, de: a.ici }));
  const vieux = avant.length ? avant : de ? RAYONS.map((_, k) => ({ k, vif: k === vif, de })) : [];
  anneaux = [...anneaux.filter((a) => !a.neuf), ...vieux.map(({ k, vif: v, de: a }) => ({
    k, vif: v, neuf: false, u: 0, a, b: { ...m, t: sens > 0 ? loin : 14 }, tour: (k % 2 ? 1 : -1) * .7 * sens,
    t0: t + (sens > 0 ? k : 4 - k) * 38, d: 620,
  }))];
  lueur = t + 160;
}
// La page suivante est là. « vers » donne la place de ses anneaux ; sans elle, les anciens finissent seulement leur course.
export function arriver({ vers, vif, sens, pose: posee }) {
  if (!toile) { posee(); return; } // passage arrêté en route : la page montre ses anneaux tout de suite
  const t = performance.now(), m = milieu(), b = vers?.();
  if (b) {
    but = vers;
    anneaux.push(...RAYONS.map((_, k) => ({
      k, vif: k === vif, neuf: true, u: 0, a: { ...m, t: sens > 0 ? 12 : Math.max(innerWidth, innerHeight) * 4.5 }, b, tour: (k % 2 ? -1 : 1) * 1.1 * sens,
      t0: t + (sens > 0 ? k : 4 - k) * 42, d: 900,
    })));
  }
  fin = posee;
}
// La barre d'adresse d'un téléphone change la hauteur, pas la largeur : on continue.
addEventListener('resize', () => { if (toile && innerWidth !== large) { const f = fin; arreter(); f?.(); } });
