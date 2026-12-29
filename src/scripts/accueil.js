// Accueil : introduction, anneaux, défilement et surprise. Le coffre 3D arrive après le texte.
import { souvenirs, ambiance, bruit, lumiere } from './site.js';
import { chaquePage, scene as voyage } from './voyage.js';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const reduit = matchMedia('(prefers-reduced-motion:reduce)').matches;
const petit = innerWidth <= 900;
const attend = (ms) => new Promise((r) => setTimeout(r, ms));
// Un seul coffre pour toute la visite : il attend en pause pendant qu'on lit les autres pages.
let coffre = null, toile = null;

function accueil() {
  const scene = $('.scene');
  if (!scene) return;
  const corps = document.body, tete = $('.tete'), cadre = $('.cadre');
  const liens = $$('.anneaux a'), secret = $('.souvenirs'), ouvrir = $('.ouvrir-coffre');
  const quitte = new AbortController(), { signal } = quitte;
  const ecoute = (cible, type, f, o = {}) => cible.addEventListener(type, f, { signal, ...o });
  let occupe = false, p = 0, intro = 0, actif = -1, ouvert = false, cran = 0, taire = null;

  if (coffre) { $('#coffre').replaceWith(toile); toile.style.cursor = ''; coffre.remettre(); coffre.taille(); coffre.reprise(); corps.classList.add('coffre-pret'); }
  else toile = $('#coffre');

  function vif(i) {
    liens.forEach((l, j) => l.classList.toggle('vif', j === i));
    if (coffre) coffre.et.actif = i;
    // Le cran attend que la souris se pose un peu : balayer le coffre ne fait pas de roulement.
    if (i !== actif) { clearTimeout(cran); if (i >= 0) cran = setTimeout(() => bruit('cran', .58, .94 + i * .03), 90); }
    actif = i;
    ambiance({ anneau: i });
  }
  const survol = (i) => { if (!occupe) vif(i); };
  liens.forEach((l, i) => {
    ecoute(l, 'pointerenter', () => survol(i)); ecoute(l, 'focus', () => survol(i));
    ecoute(l, 'pointerleave', () => survol(-1)); ecoute(l, 'blur', () => survol(-1));
  });

  // On quitte l'accueil : l'anneau choisi s'enclenche, le coffre s'ouvre, et ses anneaux partent avec le visiteur.
  voyage.depart = async (vers) => {
    const etait = corps.classList.contains('en-intro') || corps.classList.contains('en-souvenir');
    occupe = true; finIntro();
    if (!coffre || etait || p > 0.05) return null;
    const i = liens.findIndex((l) => new URL(l.href).pathname === vers.pathname);
    coffre.et.sx = coffre.et.sy = 0; vif(i); await attend(420);
    const c = coffre.cercle();
    coffre.et.ouv = 1; ambiance({ tout: 1 }); bruit('ouverture', .9);
    return { ...c, i };
  };
  // On y revient : les anneaux reprennent leur place sur le coffre, s'il est déjà là.
  voyage.arrivee = () => { if (!coffre || p > 0.05) return null; coffre.image(performance.now()); return coffre.cercle(); };

  function defile() {
    p = Math.min(1, Math.max(0, scrollY / (scene.offsetHeight - innerHeight)));
    tete.classList.toggle('pose', scrollY > scene.offsetHeight - 80);
    corps.classList.toggle('sur-scene', p < 0.1);
    if (!corps.classList.contains('en-souvenir')) {
      ambiance({ tout: Math.round(p * 20) / 20 });
      if (p > 0.55 && p < 1 && !ouvert) bruit('ouverture', .85);
      if (p > 0.55) ouvert = true; else if (p < 0.3) ouvert = false;
    }
    if (coffre) { coffre.et.p = p; coffre.et.visible = scrollY < scene.offsetHeight; }
    $('.identite').classList.toggle('efface', p > 0.07);
    $('.anneaux').classList.toggle('efface', p > 0.07);
    $$('.bas-scene').forEach((b) => b.classList.toggle('efface', p > 0.04));
    $$('.temps').forEach((t) => t.classList.toggle('la', p >= +t.dataset.de && p < +t.dataset.a));
  }
  ecoute(window, 'scroll', defile, { passive: true });
  ecoute(window, 'resize', defile);
  defile();

  function finIntro() {
    cancelAnimationFrame(intro); taire?.(); taire = null;
    corps.classList.remove('en-intro'); html.classList.remove('attend-intro');
    if (coffre) coffre.et.intro = 1;
    try { localStorage.setItem('intro-vue', '1'); } catch {}
  }
  function joueIntro() {
    if (!coffre || reduit) return finIntro();
    finIntro(); scrollTo(0, 0); corps.classList.add('en-intro'); html.classList.remove('attend-intro');
    coffre.et.intro = 0;
    // L'horloge avance avec les images affichées : si la machine s'arrête un instant, l'introduction l'attend au lieu de sauter.
    let x = 0, avant = 0;
    const pas = (t) => {
      x = Math.min(1, x + (avant ? Math.min(100, Math.max(0, t - avant)) : 0) / 3600); avant = t;
      coffre.et.intro = x;
      // Le son des anneaux part dès qu'il le peut, calé sur l'image. À la première visite, il attend un clic ou une touche : règle des navigateurs.
      if (!taire && x < 0.9) taire = bruit('anneaux', 0.9, 1, x * 3.6) || null;
      if (x < 1) intro = requestAnimationFrame(pas); else { taire = null; finIntro(); } // arrivée au bout : l'enclenchement résonne
    };
    intro = requestAnimationFrame(pas);
  }
  ecoute($('.passer'), 'click', finIntro);
  ecoute($('.rejouer'), 'click', joueIntro);
  const interrompt = () => (corps.classList.contains('en-intro') || html.classList.contains('attend-intro')) && finIntro();
  ecoute(window, 'wheel', interrompt, { passive: true });
  ecoute(window, 'touchmove', interrompt, { passive: true });
  ecoute(document, 'visibilitychange', () => document.hidden && corps.classList.contains('en-intro') && finIntro());

  ecoute(cadre, 'pointermove', (e) => {
    if (!coffre || occupe || e.pointerType === 'touch' || corps.classList.contains('en-souvenir')) return;
    coffre.et.sx = (e.clientX / innerWidth) * 2 - 1; coffre.et.sy = -((e.clientY / innerHeight) * 2 - 1);
    if (e.target === toile && p < 0.05) { const i = coffre.toucher(e.clientX, e.clientY); if (i !== actif) vif(i); toile.style.cursor = i >= 0 ? 'pointer' : ''; }
  });
  ecoute(toile, 'click', (e) => {
    if (!coffre || occupe || p > 0.05 || corps.classList.contains('en-intro')) return;
    const i = coffre.toucher(e.clientX, e.clientY);
    if (i >= 0) liens[i].click();
  });

  // La surprise, quand les trois souvenirs sont réunis.
  function souvenir(montre) {
    corps.classList.toggle('en-souvenir', montre); secret.hidden = !montre; ambiance({ tout: montre ? 1 : 0 });
    if (montre) bruit('ouverture', .9);
    if (coffre) { coffre.et.ouv = montre ? 1 : 0; coffre.et.actif = -1; coffre.et.sx = coffre.et.sy = 0; }
    if (montre) { scrollTo(0, 0); $('h2', secret).focus({ preventScroll: true }); } else ouvrir.focus({ preventScroll: true });
  }
  const reunis = souvenirs().length >= 3;
  if (reunis) {
    ouvrir.hidden = false;
    ecoute(ouvrir, 'click', () => { finIntro(); souvenir(true); });
    ecoute($('.fermer', secret), 'click', () => souvenir(false));
  }
  ecoute(window, 'keydown', (e) => {
    if (e.key !== 'Escape') return;
    interrompt();
    if (corps.classList.contains('en-souvenir')) souvenir(false);
  });

  // Retour depuis un autre site : le coffre est refermé.
  ecoute(window, 'pageshow', (e) => {
    if (!e.persisted) return;
    occupe = false; vif(-1);
    if (coffre) coffre.et.ouv = 0;
  });
  document.addEventListener('astro:before-swap', () => {
    cancelAnimationFrame(intro); taire?.(); quitte.abort(); voyage.depart = voyage.arrivee = null; coffre?.pause();
  }, { once: true });

  const direct = location.hash === '#souvenirs' && reunis;
  if (coffre) { html.classList.remove('attend-intro'); if (direct) souvenir(true); return; }
  (async () => {
    let neuf;
    try {
      const [{ creerCoffre }] = await Promise.all([import('./coffre.js'), document.fonts.load('40px Marcellus').catch(() => {})]);
      if (signal.aborted) return; // la page a déjà changé
      neuf = await creerCoffre(toile, { mobile: petit, reduit });
      await neuf.prete();
      // Page ouverte dans un onglet en arrière-plan : on attend le visiteur pour commencer.
      if (document.hidden) await new Promise((r) => document.addEventListener('visibilitychange', r, { once: true }));
      if (signal.aborted) { neuf.detruire(); return; }
    } catch {
      // Pas de 3D sur cet appareil : l'image fixe du coffre reste en place.
      html.classList.remove('attend-intro');
      return;
    }
    coffre = neuf; coffre.et.lumiere = lumiere;
    // Carte graphique interrompue : l'image fixe revient, et la prochaine visite recrée un coffre.
    toile.addEventListener('webglcontextlost', () => { document.body.classList.remove('coffre-pret'); coffre?.pause(); coffre = null; });
    if (html.classList.contains('attend-intro') && !direct && scrollY < 10) joueIntro(); else { html.classList.remove('attend-intro'); coffre.et.intro = 1; }
    defile(); coffre.image(performance.now()); coffre.reprise();
    corps.classList.add('coffre-pret');
    if (direct) souvenir(true);
  })();
}
chaquePage(accueil);
