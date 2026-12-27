import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const type = z.enum(['academique', 'personnel']);

// Les 6 grandes fiches. S'il manque un champ, le site refuse de se construire.
const projets = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/projets' }),
  schema: ({ image }) => z.object({
    ordre: z.number(),
    titre: z.string(),
    question: z.string(),
    resume: z.string(),
    type,
    cadre: z.string(),
    periode: z.string(),
    equipe: z.string(),
    role: z.string(),
    outils: z.array(z.string()),
    image: image().optional(),
    alt: z.string().optional(),
    credit: z.string().optional(),
    aCote: z.boolean().default(false),
    schema: z.enum(['jarvis', 'blackjack', 'dominion']).optional(),
    competences: z.array(z.object({ texte: z.string(), vers: z.string().optional() })),
    suite: z.string(),
  }).refine((d) => d.schema || (d.image && d.alt), 'Il faut une image avec son texte alternatif, ou un schéma.'),
});

// Les projets courts, dépliés dans la page Projets.
const courts = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/courts' }),
  schema: z.object({
    ordre: z.number(),
    titre: z.string(),
    accroche: z.string(),
    type,
    quand: z.string(),
  }),
});

export const collections = { projets, courts };
