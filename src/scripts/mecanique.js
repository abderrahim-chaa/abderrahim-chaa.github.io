// Les bruits mécaniques : cran d'un anneau, ouverture du coffre, objet trouvé, anneaux de l'introduction. Indépendants de la musique.
import cran from '../son/cran.mp3?url';
import ouverture from '../son/ouverture.mp3?url';
import trouve from '../son/trouve.mp3?url';
import anneaux from '../son/anneaux.mp3?url';
// Leur niveau quand la musique est coupée, par rapport à celui avec musique. À 0, ils se taisent avec elle.
const SANS_MUSIQUE = 0.4;
const fichiers = { cran, ouverture, trouve, anneaux }, bruits = {};
let ctx, precedent = null;

// À appeler pendant un geste (clic, touche) : aucun navigateur ne laisse sortir un son avant.
export function eveiller() {
  if (!(window.AudioContext || window.webkitAudioContext) || navigator.userActivation?.hasBeenActive === false) return;
  if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext;
  try { ctx = new A({ sampleRate: 32000 }); } catch { ctx = new A(); }
  ctx.resume();
  // Un plus, jamais une condition : un bruit absent ne gêne rien.
  for (const [nom, f] of Object.entries(fichiers)) fetch(f).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)).then((b) => { bruits[nom] = b; }).catch(() => {});
}
// vitesse : un petit anneau sonne un peu plus haut qu'un grand. depuis : l'endroit du son où commencer, en secondes.
// Renvoie de quoi le faire taire, ou faux s'il n'est pas parti.
export function bruit(nom, volume, vitesse = 1, musique = false, depuis = 0) {
  const v = volume * (musique ? 1 : SANS_MUSIQUE);
  if (!v || !bruits[nom] || ctx.state !== 'running') return false;
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = bruits[nom]; s.playbackRate.value = vitesse; g.gain.value = v;
  if (depuis > .15) { g.gain.value = 0; g.gain.setTargetAtTime(v, ctx.currentTime, .15); } // pris en route : il monte doucement
  s.connect(g).connect(ctx.destination); s.start(0, depuis);
  // Deux crans ne s'empilent pas : le nouveau étouffe le précédent.
  if (nom === 'cran') { precedent?.gain.setTargetAtTime(0, ctx.currentTime, 0.013); precedent = g; }
  return () => g.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
}
// Page masquée ou quittée : plus rien ne tourne.
const dort = () => { if (ctx?.state === 'running') ctx.suspend(); }, reveille = () => ctx?.resume();
document.addEventListener('visibilitychange', () => (document.hidden ? dort() : reveille()));
addEventListener('pagehide', dort);
addEventListener('pageshow', (e) => { if (e.persisted) reveille(); });
