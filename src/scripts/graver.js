// Les gravures se tracent quand on arrive dessus : lignes de construction, contour, détails, puis la lumière au cœur.
// Sans JavaScript ou en mouvement réduit, elles sont simplement là.
let veille = null;
function tracer(g) {
  g.classList.remove('attend');
  const t = document.documentElement.classList.contains('arrive') ? 550 : 0; // laisser les anneaux se poser
  for (const e of g.querySelectorAll('svg :is(path,circle,ellipse,rect)')) {
    if (e.closest('defs')) continue;
    const opacite = getComputedStyle(e).opacity, parait = (delay, duration) => e.animate({ opacity: [0, opacite] }, { delay: t + delay, duration, fill: 'backwards', easing: 'ease-out' });
    if (e.matches('.fond:not(.rivet)')) continue; // les caches gardent leur rôle pendant le tracé
    if (e.closest('.trace')) parait(0, 700);
    else if (e.matches('.coeur')) parait(1900, 900);
    else if (e.matches('.fort,.gachette')) {
      const l = e.getTotalLength();
      e.animate({ strokeDasharray: [`${l} ${l}`, `${l} ${l}`], strokeDashoffset: [l, 0] }, { delay: t + 250, duration: 1500, fill: 'backwards', easing: 'cubic-bezier(.5,0,.15,1)' });
    } else parait(1150 + Math.random() * 500, 800);
  }
}
export function graver() {
  veille?.disconnect(); veille = null;
  const l = [...document.querySelectorAll('.gravure')];
  if (!l.length || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  veille = new IntersectionObserver((vus) => { for (const v of vus) if (v.isIntersecting) { veille.unobserve(v.target); tracer(v.target); } }, { threshold: .35 });
  l.forEach((g) => { g.classList.add('attend'); veille.observe(g); });
}
