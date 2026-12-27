// Repères de lecture : la partie en cours s'éclaire dans le sommaire, et le trait ambré avance avec la page.
let quitte = null;
export function lecture() {
  quitte?.abort(); quitte = null;
  const navs = [...document.querySelectorAll('.reperes')].map((nav) => {
    const liens = [...nav.querySelectorAll('ul a')], cibles = liens.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
    return { nav, liens, cibles, nom: nav.querySelector('b'), titre: nav.querySelector('b').textContent, bouton: nav.querySelector('button'), ici: -2 };
  }).filter((n) => n.cibles.every(Boolean));
  if (!navs.length) return;
  quitte = new AbortController(); const { signal } = quitte;
  const plier = (n, ouvert) => { n.nav.classList.toggle('ouvert', ouvert); n.bouton.setAttribute('aria-expanded', String(ouvert)); };

  let prevu = 0;
  function suivre() {
    prevu = 0;
    const ligne = 180; // sous l'endroit où un lien du sommaire dépose son titre, au-dessus du titre suivant
    const bas = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    for (const n of navs) {
      if (!n.nav.checkVisibility()) continue;
      const hauts = n.cibles.map((c) => c.getBoundingClientRect().top), dernier = n.cibles.at(-1);
      const zone = dernier.closest('section,.lecture') ?? dernier, fin = zone.getBoundingClientRect().bottom;
      let i = hauts.findLastIndex((h) => h <= ligne);
      if (bas && fin < innerHeight) i = hauts.length - 1;
      const suite = hauts[i + 1] ?? fin, part = i < 0 ? 0 : Math.min(1, Math.max(0, (ligne - hauts[i]) / Math.max(1, suite - hauts[i])));
      n.nav.style.setProperty('--lu', i < 0 ? 0 : ((i + part) / hauts.length).toFixed(4));
      if (i === n.ici) continue;
      n.ici = i; n.liens.forEach((a, j) => { if (j === i) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
      n.nom.textContent = i < 0 ? n.titre : n.liens[i].textContent;
    }
  }
  const demande = () => { prevu ||= requestAnimationFrame(suivre); };
  addEventListener('scroll', demande, { passive: true, signal }); addEventListener('resize', demande, { signal });
  for (const n of navs) {
    n.bouton.addEventListener('click', () => plier(n, !n.nav.classList.contains('ouvert')), { signal });
    n.nav.addEventListener('click', (e) => { if (e.target.closest('a')) plier(n, false); }, { signal });
  }
  addEventListener('keydown', (e) => { if (e.key === 'Escape') for (const n of navs) if (n.nav.classList.contains('ouvert')) { plier(n, false); n.bouton.focus(); } }, { signal });
  document.addEventListener('click', (e) => { for (const n of navs) if (!n.nav.contains(e.target)) plier(n, false); }, { signal });
  suivre();
}
// Un lien du sommaire fait défiler la page au lieu de sauter.
document.addEventListener('click', (e) => {
  if (!e.target.closest('.reperes a,.sommaire a') || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const html = document.documentElement; html.classList.add('glisse'); setTimeout(() => html.classList.remove('glisse'), 900);
}, { capture: true });
