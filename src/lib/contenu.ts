import { getCollection, type CollectionEntry } from 'astro:content';
import agenda from '../data/agenda.json';

export type Soin = CollectionEntry<'soins'>;
export type Praticien = CollectionEntry<'praticiens'>;
export type Article = CollectionEntry<'articles'>;

const base = import.meta.env.BASE_URL;

const couleurs: Record<Praticien['data']['couleur'], string> = {
  sauge: 'var(--osteo)',
  ardoise: 'var(--kine)',
  miel: 'var(--diet)',
  lavande: 'var(--sophro)',
};

const ordreJours = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

export const couleurPraticien = (praticien: Praticien) => couleurs[praticien.data.couleur];

export const lien = (chemin = '') => `${base}${chemin}`;

export function lienRdv(options: { soin?: string; praticien?: string } = {}) {
  const parametres = new URLSearchParams();
  if (options.soin) parametres.set('soin', options.soin);
  if (options.praticien) parametres.set('praticien', options.praticien);
  const requete = parametres.toString();
  return `${base}rendez-vous/${requete ? `?${requete}` : ''}`;
}

export function joursPresence(idPraticien: string) {
  const fiche = (agenda.praticiens as Record<string, { jours: Record<string, string[]> }>)[idPraticien];
  if (!fiche) return [];
  return Object.keys(fiche.jours).sort((a, b) => ordreJours.indexOf(a) - ordreJours.indexOf(b));
}

export function joursEnPhrase(jours: string[]) {
  if (jours.length === 0) return '';
  if (jours.length === 1) return jours[0];
  return `${jours.slice(0, -1).join(', ')} et ${jours[jours.length - 1]}`;
}

export function tempsLecture(texte = '') {
  const mots = texte.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(mots / 200));
}

const formatDate = new Intl.DateTimeFormat('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' });
export const formaterDate = (date: Date) => formatDate.format(date);

export const formaterPrix = (montant: number) =>
  new Intl.NumberFormat('fr-BE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(montant);

export async function soinsTries() {
  return (await getCollection('soins')).sort((a, b) => a.data.ordre - b.data.ordre);
}

export async function praticiensTries() {
  return (await getCollection('praticiens')).sort((a, b) => a.data.ordre - b.data.ordre);
}

export async function articlesTries() {
  return (await getCollection('articles')).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function praticiensDuSoin(idSoin: string) {
  return (await praticiensTries()).filter((p) => p.data.soin.id === idSoin);
}

export async function verifierReferences() {
  const ids = new Set((await getCollection('soins')).map((s) => s.id));
  const idsPraticiens = new Set((await getCollection('praticiens')).map((p) => p.id));
  const erreurs: string[] = [];
  for (const p of await getCollection('praticiens')) if (!ids.has(p.data.soin.id)) erreurs.push(`praticiens/${p.id} → soin « ${p.data.soin.id} » inconnu`);
  for (const f of await getCollection('faq')) if (!ids.has(f.data.soin.id)) erreurs.push(`faq/${f.id} → soin « ${f.data.soin.id} » inconnu`);
  for (const a of await getCollection('articles')) {
    if (!ids.has(a.data.soin.id)) erreurs.push(`articles/${a.id} → soin « ${a.data.soin.id} » inconnu`);
    if (!idsPraticiens.has(a.data.auteur.id)) erreurs.push(`articles/${a.id} → auteur « ${a.data.auteur.id} » inconnu`);
  }
  for (const a of await getCollection('avis')) if (!ids.has(a.data.soin.id)) erreurs.push(`avis/${a.id} → soin « ${a.data.soin.id} » inconnu`);
  if (erreurs.length) throw new Error(`Références de contenu invalides :\n${erreurs.join('\n')}`);
}
