// Commun à toutes les pages : menu, en-tête, objets cachés, images, musique.
import { chaquePage, surPose } from './voyage.js';
import * as mecanique from './mecanique.js';
import { lecture } from './lecture.js';
import { graver } from './graver.js';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let tete, bouton, avis, touche;

function menu(ouvert) {
  tete.classList.toggle('ouvert', ouvert);
  bouton.setAttribute('aria-expanded', String(ouvert));
  bouton.textContent = ouvert ? 'Fermer' : 'Menu';
  document.documentElement.classList.toggle('menu-ouvert', ouvert);
  $$('main,.pied').forEach((e) => { e.inert = ouvert; });
}
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && tete.classList.contains('ouvert')) { menu(false); bouton.focus(); }
});
document.addEventListener('click', (e) => { if (!tete.contains(e.target)) menu(false); });

const pose = () => { if (!document.body.classList.contains('sur-accueil')) tete.classList.toggle('pose', scrollY > 40); };
addEventListener('scroll', pose, { passive: true });
// Retour arrière depuis un autre site : le menu est refermé.
addEventListener('pageshow', () => menu(false));
// Sur téléphone, le menu se referme dès le choix : on voit le coffre s'ouvrir.
document.addEventListener('astro:before-preparation', () => menu(false));

// Objets cachés. Rien n'est envoyé : le navigateur retient seulement ce qui est trouvé.
export function souvenirs() {
  try { const l = JSON.parse(localStorage.getItem('souvenirs')); return Array.isArray(l) ? l : []; } catch { return []; }
}
const phrases = {
  scratch: 'Mon premier bloc Scratch, au collège.',
  ballon: 'Le basket, depuis le lycée.',
  console: 'La Nintendo DS, mes premiers univers.',
};
const trouves = new Set(souvenirs().filter((n) => n in phrases));
let minuterie;
function dire(texte, duree = 4500) {
  avis.textContent = texte; avis.classList.add('la');
  clearTimeout(minuterie); minuterie = setTimeout(() => avis.classList.remove('la'), duree);
}
const cacher = () => $$('.secret').forEach((s) => {
  const nom = s.dataset.secret;
  if (trouves.has(nom)) s.classList.add('vu');
  s.addEventListener('click', () => {
    bruit('trouve', joue ? .45 : .8); // clair et long, il ressort déjà sur la musique
    trouves.add(nom); s.classList.add('vu');
    try { localStorage.setItem('souvenirs', JSON.stringify([...trouves])); } catch {}
    const tous = trouves.size === 3;
    dire(`${phrases[nom]} ${tous ? 'Les trois souvenirs sont réunis. ' : `Souvenir ${trouves.size} sur 3.`}`, tous ? 12000 : 4500);
    if (tous) { const a = document.createElement('a'); a.href = '/#souvenirs'; a.textContent = 'Retourner au coffre'; avis.append(a); }
  });
});

// Copier l'adresse e-mail.
const copier = () => $$('[data-copier]').forEach((b) => {
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copier); dire('Adresse copiée.', 2600); } catch { dire("La copie n'a pas marché. Sélectionnez l'adresse à la main."); }
  });
});

// Une preuve s'agrandit sur place, depuis sa vignette. Sans JavaScript, le lien ouvre l'image.
const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function agrandir(lien) {
  const petite = $('img', lien), figure = lien.closest('figure');
  const d = document.createElement('dialog'), vue = document.createElement('div'), grande = new Image();
  const bas = document.createElement('footer'), legende = document.createElement('p'), choix = document.createElement('div');
  const taille = document.createElement('button'), fin = document.createElement('button');
  d.className = `loupe${figure.classList.contains('clair') ? ' clair' : ''}`;
  d.setAttribute('aria-label', 'Image agrandie');
  vue.className = 'vue'; vue.tabIndex = 0; choix.className = 'choix';
  grande.src = lien.href; grande.alt = petite.alt;
  legende.textContent = $('figcaption', figure).textContent;
  taille.type = fin.type = 'button'; taille.className = 'copier'; fin.className = 'bouton';
  taille.textContent = 'Taille réelle'; fin.textContent = 'Fermer';
  choix.append(taille, fin); bas.append(legende, choix); vue.append(grande); d.append(vue, bas); document.body.append(d);
  d.showModal(); fin.focus();
  const vol = (retour) => {
    if (calme() || !grande.naturalWidth || d.classList.contains('reelle')) return Promise.resolve();
    const p = petite.getBoundingClientRect(), g = grande.getBoundingClientRect();
    const k = [{ transform: `translate(${p.left + p.width / 2 - g.left - g.width / 2}px,${p.top + p.height / 2 - g.top - g.height / 2}px) scale(${p.width / g.width})` }, { transform: 'none' }];
    return grande.animate(retour ? k.reverse() : k, { duration: retour ? 240 : 480, easing: 'cubic-bezier(.16,1,.3,1)', fill: retour ? 'forwards' : 'none' }).finished.catch(() => {});
  };
  grande.decode().catch(() => {}).then(() => vol(false));
  const change = () => { taille.textContent = d.classList.toggle('reelle') ? 'Ajuster à l’écran' : 'Taille réelle'; };
  let ferme = false;
  const fermer = async () => { if (ferme) return; ferme = true; await vol(true); d.close(); d.remove(); lien.focus({ preventScroll: true }); };
  taille.addEventListener('click', change); grande.addEventListener('click', change); fin.addEventListener('click', fermer);
  vue.addEventListener('click', (e) => { if (e.target === vue) fermer(); });
  d.addEventListener('cancel', (e) => { e.preventDefault(); fermer(); });
}
document.addEventListener('click', (e) => {
  const lien = e.target.closest('.preuve a');
  if (!lien || !$('img', lien) || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault(); agrandir(lien);
});

// Musique : coupée par défaut. Elle continue d'une page à l'autre ; le choix et l'endroit du morceau sont gardés si on recharge.
const garde = { lire(z, k) { try { return window[z].getItem(k); } catch { return null; } }, ecrire(z, k, v) { try { window[z].setItem(k, v); } catch {} } };
let son = null, joue = false, voulu = false;
const etat = { anneau: -1, tout: 0 };
let enAttente = false;
function montrer(attend = false) {
  enAttente = attend;
  touche.classList.toggle('joue', joue); touche.classList.toggle('attend', attend);
  $('span', touche).textContent = joue ? 'Couper' : 'Écouter';
  touche.setAttribute('aria-label', joue ? 'Couper la musique du site' : 'Écouter la musique du site');
}
async function lancer() {
  voulu = true; montrer(true);
  try {
    son ||= await import('./son.js');
    if (!voulu) return;
    const p = JSON.parse(garde.lire('sessionStorage', 'morceau') || '0');
    const sort = await son.jouer(Number.isFinite(p) ? p : 0);
    if (!voulu) { son.couper(0.1); return; }
    son.ambiance(etat); joue = sort; montrer();
  } catch {
    voulu = joue = false; montrer(); dire("La musique n'a pas pu se charger. Réessayez dans un instant.");
  }
}
function arreter() { voulu = joue = false; son?.couper(); montrer(); setTimeout(() => { if (!voulu) son?.dormir(); }, 900); }
const audible = !!(window.AudioContext || window.webkitAudioContext);
// Une page vient d'arriver : l'en-tête et le contenu sont neufs, la musique et les écouteurs globaux restent.
chaquePage(() => {
  lecture(); graver();
  tete = $('.tete'); bouton = $('.ouvre-menu'); avis = $('.trouve'); touche = $('.son');
  bouton.addEventListener('click', () => menu(!tete.classList.contains('ouvert')));
  touche.addEventListener('click', () => {
    const oui = !joue; garde.ecrire('localStorage', 'musique', oui ? '1' : '0');
    if (oui) lancer(); else arreter();
  });
  pose(); cacher(); copier();
  touche.hidden = !audible; if (audible) montrer(enAttente);
  ambiance({ anneau: Number(document.body.dataset.anneau), tout: 0 });
});
surPose(() => bruit('cran', .62, .85));
if (audible) {
  // Déjà choisie : elle reprend. Si le navigateur attend un geste, le premier clic ou la première touche suffit.
  if (garde.lire('localStorage', 'musique') === '1') lancer();
  const geste = (e) => { if (voulu && !joue && !touche.contains(e.target)) lancer(); };
  addEventListener('pointerup', geste); addEventListener('keydown', geste);
  // Les bruits mécaniques se préparent au premier geste, même musique coupée.
  for (const g of ['pointerdown', 'pointerup', 'keydown']) addEventListener(g, mecanique.eveiller);
  document.addEventListener('visibilitychange', () => { if (!joue) return; if (document.hidden) son.dormir(); else son.jouer(); });
  addEventListener('pagehide', () => { if (joue) { garde.ecrire('sessionStorage', 'morceau', JSON.stringify(son.position())); son.dormir(); } });
  addEventListener('pageshow', (e) => { if (e.persisted && joue) son.jouer(); });
}
export function ambiance(change) {
  if (Object.keys(change).every((k) => etat[k] === change[k])) return;
  Object.assign(etat, change); if (joue) son.ambiance(etat);
}
// Les bruits mécaniques sont plus discrets quand la musique est coupée. La lumière, elle, ne suit que la musique.
export function bruit(nom, volume, vitesse, depuis) {
  const taire = mecanique.bruit(nom, volume, vitesse, joue, depuis);
  if (taire && joue && nom === 'ouverture') son.effacer();
  return taire;
}
export const lumiere = () => (joue ? son.energie() : 0);
