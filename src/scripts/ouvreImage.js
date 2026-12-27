// L'image d'un projet s'agrandit jusqu'à devenir l'en-tête de sa fiche. Au retour, elle reprend sa place dans la liste.
const html = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const vue = 'img,.schema';
const visible = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > innerHeight * .12 && r.top < innerHeight * .88; };
const attend = (ms) => new Promise((r) => setTimeout(r, ms));
let copie = null;

// À appeler dès le clic, tant que la page de départ est entière.
export function saisir(e) {
  ranger();
  const carte = e.sourceElement?.closest?.('.fiche,.grand,.moyen,.suivant a');
  let source = carte && $(vue, carte), retour = false;
  if (!source && $('.affiche') && (e.to.pathname === '/projets/' || e.to.pathname === '/')) { source = $(`.affiche :is(${vue})`); retour = true; }
  if (!source || !visible(source)) return false;
  const r = source.getBoundingClientRect(), st = getComputedStyle(source), boite = document.createElement('span');
  let dedans;
  if (source.matches('img')) { dedans = new Image(); dedans.src = source.currentSrc || source.src; dedans.alt = ''; dedans.style.objectPosition = st.objectPosition; }
  else dedans = source.cloneNode(true);
  boite.className = `fantome${retour && source.matches('.affiche:not(.dessin) img') ? ' voile' : ''}`; boite.setAttribute('aria-hidden', 'true'); boite.append(dedans);
  Object.assign(boite.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, filter: st.filter, borderRadius: st.borderRadius });
  html.append(boite);
  copie = { boite, dedans, retour, r, de: e.from.pathname, filtre: st.filter, rayon: st.borderRadius, cadrage: st.objectPosition };
  return true;
}
export function ranger() { copie?.boite.remove(); copie = null; }

export async function poser() {
  if (!copie) return;
  const c = copie, { boite, dedans, retour } = c;
  const cible = retour
    ? [...document.querySelectorAll('.fiche,.grand,.moyen')].filter((a) => a.pathname === c.de).map((a) => $(vue, a))[0]
    : $(`.affiche :is(${vue})`);
  const efface = async (ms) => { await boite.animate({ opacity: [1, 0] }, { duration: ms, fill: 'forwards' }).finished.catch(() => {}); if (copie === c) copie = null; boite.remove(); };
  if (!cible || !visible(cible)) return efface(220);
  // À l'aller, la copie passe sous le titre de la fiche ; au retour, elle reste au-dessus de la liste.
  const pere = retour ? null : cible.closest('.affiche');
  if (pere) { pere.append(boite); boite.style.position = 'absolute'; html.classList.add('image'); }
  const o = pere ? pere.getBoundingClientRect() : { left: 0, top: 0 }, b = cible.getBoundingClientRect(), st = getComputedStyle(cible);
  const px = (r) => ({ left: `${r.left - o.left}px`, top: `${r.top - o.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  const reglage = { duration: 720, easing: 'cubic-bezier(.3,.05,.1,1)', fill: 'both' };
  cible.style.visibility = 'hidden';
  if (dedans.matches('img')) dedans.animate({ objectPosition: [c.cadrage, st.objectPosition] }, reglage);
  await boite.animate([{ ...px(c.r), filter: c.filtre, borderRadius: c.rayon }, { ...px(b), filter: st.filter, borderRadius: st.borderRadius }], reglage).finished.catch(() => {});
  if (cible.decode) await Promise.race([cible.decode().catch(() => {}), attend(1500)]);
  cible.style.visibility = ''; html.classList.remove('image', 'arrive'); // ensemble : sinon le fondu de la page repartirait
  await efface(200);
}
