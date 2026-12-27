import { competences } from './apprentissage';

// Les cinq anneaux du coffre, dans l'ordre : une page chacun.
export const pages = [
  { href: '/projets/', nom: 'Projets', detail: "Ce que j'ai construit" },
  { href: '/passions/', nom: 'Passions', detail: 'Ce qui me fait avancer' },
  { href: '/parcours/', nom: 'Parcours et CV', detail: "D'où je viens, où je vais" },
  { href: '/portfolio-apprentissage/', nom: 'Apprentissage', detail: 'Mes compétences, avec preuves' },
  { href: '/contact/', nom: 'Contact', detail: "M'écrire" },
];

// Compétences du BUT travaillées dans un projet : lues dans la fiche et dans les traces du portfolio d'apprentissage.
export function codes(adresse: string, vers: (string | undefined)[] = []) {
  return competences.flatMap((c) => {
    const n = c.elements[0].id.slice(0, 2);
    const oui = vers.some((v) => v?.startsWith(n)) || c.elements.some((e) => e.trace.href === adresse);
    return oui ? [`${n.toUpperCase()} ${c.nom}`] : [];
  });
}
