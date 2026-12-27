// La musique du site : cinq couches de 48 s, une par anneau, jouées ensemble. Chargée seulement si on la demande.
import projets from '../son/projets.mp3?url';
import passions from '../son/passions.mp3?url';
import parcours from '../son/parcours.mp3?url';
import apprentissage from '../son/apprentissage.mp3?url';
import contact from '../son/contact.mp3?url';
const fichiers = [projets, passions, parcours, apprentissage, contact];
const BOUCLE = 48, MARGE = 0.5, VOLUME = 0.7;
const FOND = [0.4, 0, 0, 0.6, 0]; // ce qu'on entend toujours : l'horloge et les cordes
let ctx, sortie, gains, oreille, onde, vif = 0, fond = 0, dernier = 0, depart = 0, pret, allume = false;

function preparer() {
  const A = window.AudioContext || window.webkitAudioContext;
  try { ctx = new A({ sampleRate: 32000 }); } catch { ctx = new A(); }
  sortie = ctx.createGain(); sortie.gain.value = 0; sortie.connect(ctx.destination);
  oreille = ctx.createAnalyser(); oreille.fftSize = 1024; onde = new Float32Array(1024); sortie.connect(oreille);
  gains = FOND.map((v) => { const g = ctx.createGain(); g.gain.value = v; g.connect(sortie); return g; });
}
async function lire(f) {
  const r = await fetch(f);
  if (!r.ok) throw new Error(`Son introuvable : ${f}`);
  return ctx.decodeAudioData(await r.arrayBuffer());
}
async function charger(position) {
  const sons = await Promise.all(fichiers.map(lire));
  const debut = ctx.currentTime + 0.05;
  depart = debut - position;
  sons.forEach((son, i) => {
    const s = ctx.createBufferSource();
    s.buffer = son; s.loop = true; s.loopStart = MARGE; s.loopEnd = MARGE + BOUCLE;
    s.connect(gains[i]); s.start(debut, MARGE + position);
  });
}
const vers = (g, v, duree) => { const t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, duree / 3); };

// Renvoie vrai si le son sort vraiment : un navigateur peut attendre un premier geste.
export async function jouer(position = 0) {
  if (!ctx) preparer();
  const reprise = ctx.resume();
  try { await (pret ||= charger(position % BOUCLE)); } catch (e) { pret = null; throw e; }
  await Promise.race([reprise, new Promise((r) => setTimeout(r, 300))]);
  if (ctx.state !== 'running') return false;
  allume = true; vers(sortie.gain, VOLUME, 1.2);
  return true;
}
export function couper(duree = 0.5) { allume = false; if (ctx) vers(sortie.gain, 0, duree); }
export const dormir = () => ctx?.suspend();
export const position = () => (pret && ctx ? (((ctx.currentTime - depart) % BOUCLE) + BOUCLE) % BOUCLE : 0);
// anneau : la couche mise en avant (-1 : aucune). tout : de 0 à 1, l'ouverture du coffre réunit les cinq.
export function ambiance({ anneau = -1, tout = 0 }) {
  if (!ctx) return;
  FOND.forEach((f, i) => { const base = i === anneau ? 1 : f; vers(gains[i].gain, base + (1 - base) * tout, 0.9); });
}
// La musique s'efface un instant pour laisser entendre l'ouverture du coffre, puis revient.
let retour;
export function effacer() {
  if (!allume) return;
  vers(sortie.gain, VOLUME * 0.6, 0.15); clearTimeout(retour);
  retour = setTimeout(() => { if (allume) vers(sortie.gain, VOLUME, 1.5); }, 1400);
}
// Ce que la lumière du coffre suit : les attaques du son au-dessus de son niveau moyen, de 0 à 1.
export function energie() {
  const t = ctx.currentTime, dt = Math.min(0.1, t - dernier);
  if (dt <= 0) return vif;
  dernier = t; oreille.getFloatTimeDomainData(onde);
  let pic = 0; for (const x of onde) pic = Math.max(pic, Math.abs(x));
  fond += (pic - fond) * (1 - Math.exp(-dt / 1.5));
  vif = Math.max(Math.min(1, Math.max(0, (pic - fond * 0.8) / 0.22)), vif * Math.exp(-dt * 3.2));
  return vif;
}
