import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context) {
  const articles = (await getCollection('articles')).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
  const items = articles.map((article) => ({
    title: article.data.titre,
    description: article.data.description,
    pubDate: article.data.date,
    link: `${import.meta.env.BASE_URL}conseils/${article.id}/`,
  }));
  return rss({
    title: 'Sève, conseils santé',
    description: 'Les conseils des praticiens du cabinet Sève à Namur : dos, sommeil, alimentation, stress. Projet démo, cabinet fictif.',
    site: new URL(import.meta.env.BASE_URL, context.site).href,
    items,
    customData: '<language>fr-be</language>',
  });
}
