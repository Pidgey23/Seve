# Sève — cabinet de santé à Namur

Site vitrine d'un cabinet pluridisciplinaire (ostéopathie, kinésithérapie, diététique, sophrologie) à Namur, avec prise de rendez-vous en ligne.

> **Projet démo, cabinet fictif.** Les praticiens, les avis, l'adresse exacte et les numéros sont inventés. Aucun rendez-vous ni message n'est réellement envoyé.

**Site en ligne :** https://pidgey23.github.io/Seve/

![Accueil sur ordinateur](docs/captures/accueil-ordinateur.png)

| Page soin | Agenda sur mobile |
|---|---|
| ![Page Ostéopathie](docs/captures/soin-ordinateur.png) | ![Choix du créneau sur mobile](docs/captures/agenda-creneaux-mobile.png) |

## Le brief

Quatre praticiens indépendants partagent une maison de maître près de la gare de Namur. Le site doit **rassurer** les patients qui hésitent, **expliquer** chaque soin et ses remboursements, et permettre de **demander un rendez-vous avec le bon praticien**. Il s'adresse à tous les âges, y compris aux personnes qui voient mal ou n'utilisent pas de souris : il doit être **utilisable par tout le monde**.

## Fonctionnalités

- **Prise de rendez-vous accessible** en 5 étapes (soin, jour, créneau, coordonnées, récapitulatif) :
  - créneaux calculés à partir des horaires de chaque praticien, des jours fériés belges et des congés, à l'heure de Bruxelles ;
  - certains créneaux marqués « pris » de façon pseudo-aléatoire mais stable ;
  - boutons radio natifs, annonces pour les lecteurs d'écran, focus géré à chaque étape ;
  - récapitulatif rédigé en une phrase, dont chaque mot ramène à son étape ;
  - brouillon gardé le temps de la session ;
  - liens pré-filtrés depuis les pages soin et praticien (`?soin=`, `?praticien=`).
- **« Quel soin pour moi ? »** en phrase à trous, qui oriente vers le bon soin.
- **Contenu en Markdown** (content collections) : praticiens, soins, FAQ, avis et articles, validés par un schéma. Un oubli (texte alternatif, soin inconnu…) fait échouer le build.
- **Pages générées** : 4 soins, 4 fiches praticien, 5 articles, avec fil d'Ariane.
- **Réglages de lecture** (bouton « Aa ») : taille du texte, espacement augmenté, réduction des animations, mémorisés sur l'appareil.
- **Recherche plein texte** sans serveur avec Pagefind.
- **Plan de la maison** qui se dessine pièce par pièce au défilement, avec une alternative en texte.
- **Plan d'accès** Leaflet / OpenStreetMap, chargé seulement à la demande.
- **Formulaires** « Être rappelé » et « Écrire un message », avec erreurs expliquées champ par champ. Ils fonctionnent en mode démo tant qu'aucune adresse Formspree n'est renseignée.
- Flux **RSS** des conseils, **sitemap**, données structurées **JSON-LD** (MedicalClinic, Person, Article, FAQPage, BreadcrumbList).

## Accessibilité et qualité

Niveau visé : **WCAG 2.2 AA**. Détail dans [docs/audit-accessibilite.md](docs/audit-accessibilite.md) et sur la page [Déclaration d'accessibilité](https://pidgey23.github.io/Seve/accessibilite/).

- **Lecteur d'écran NVDA** : parcours complet sans blocage, dont une prise de rendez-vous de bout en bout.
- **axe** : 0 erreur sur les 21 pages, sur ordinateur et sur mobile, y compris les étapes de l'agenda, le menu, la recherche et les formulaires en erreur.
- **Lighthouse**, sur l'accueil, une page soin et la page rendez-vous :

| | Performance | Accessibilité | Bonnes pratiques | SEO |
|---|---|---|---|---|
| Ordinateur | 100 | 100 | 100 | 100 |
| Mobile | 99 à 100 | 100 | 100 | 100 |

- Police **Atkinson Hyperlegible Next**, conçue pour les personnes malvoyantes. Texte en 18 px minimum, contrastes de 4,5:1 minimum.
- Aucun cookie de suivi, donc pas de bandeau cookies.

## Technologies

Astro 7 (content collections, `astro:assets`), JavaScript vanilla, CSS sans framework, Pagefind, Leaflet, @astrojs/sitemap, @astrojs/rss. Polices auto-hébergées (Fraunces, Atkinson Hyperlegible Next). Déploiement continu sur GitHub Pages avec GitHub Actions.

## Lancer le projet

```bash
npm install
npm run dev       # développement sur http://localhost:4321/Seve/
npm run build     # build + index de recherche Pagefind dans dist/
npm run preview   # aperçu du site construit (la recherche ne marche qu'ici)
```

## Modifier le contenu

| Je veux… | Fichier |
|---|---|
| changer un tarif, une durée, une spécialité | `src/content/praticiens/*.md` |
| modifier la description d'un soin, ses étapes, « Bon à savoir » | `src/content/soins/*.md` |
| ajouter une question fréquente | un fichier dans `src/content/faq/` |
| publier un conseil | un fichier dans `src/content/articles/` |
| changer les horaires, congés, jours fériés | `src/data/agenda.json` |
| changer l'adresse, le téléphone, brancher Formspree | `src/data/cabinet.json` |

## Crédits

Photos Unsplash, détaillées dans [src/assets/CREDITS.md](src/assets/CREDITS.md). Les personnes photographiées ne sont pas les praticiens. Icônes Lucide, plan © contributeurs OpenStreetMap.

Conception et développement : Pidgey23.
