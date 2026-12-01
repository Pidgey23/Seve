import { defineCollection, reference } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const texteNonVide = z.string().trim().min(1);

const soins = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/soins' }),
  schema: z.object({
    nom: texteNonVide,
    titreSeo: texteNonVide,
    description: z.string().min(50).max(170),
    accroche: texteNonVide,
    pourQui: z.array(texteNonVide).min(3),
    signes: z.array(texteNonVide).min(2),
    etapes: z
      .array(z.object({ titre: texteNonVide, texte: texteNonVide }))
      .min(3)
      .max(6),
    remboursement: texteNonVide,
    bonASavoir: texteNonVide,
    ordre: z.number().int().positive(),
  }),
});

const praticiens = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/praticiens' }),
  schema: ({ image }) =>
    z.object({
      nom: texteNonVide,
      prenom: texteNonVide,
      metier: texteNonVide,
      soin: reference('soins'),
      couleur: z.enum(['sauge', 'ardoise', 'miel', 'lavande']),
      photo: image(),
      alt: z.string().trim().min(15),
      phrase: texteNonVide,
      langues: z.array(texteNonVide).min(1),
      specialites: z.array(texteNonVide).min(1),
      duree: z.number().int().positive(),
      tarif: z.number().positive(),
      conventionne: z.boolean().default(false),
      ordre: z.number().int().positive(),
    }),
});

const faq = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/faq' }),
  schema: z.object({
    question: z.string().trim().endsWith('?'),
    soin: reference('soins'),
    ordre: z.number().int().positive(),
  }),
});

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    titre: texteNonVide,
    description: z.string().min(50).max(170),
    date: z.coerce.date(),
    auteur: reference('praticiens'),
    soin: reference('soins'),
  }),
});

const avis = defineCollection({
  loader: file('src/content/avis/avis.yaml'),
  schema: z.object({
    texte: z.string().trim().min(20),
    auteur: texteNonVide,
    soin: reference('soins'),
    fictif: z.literal(true),
    ordre: z.number().int().positive(),
  }),
});

export const collections = { soins, praticiens, faq, articles, avis };
