# Audit d'accessibilité — Sève

Audit du 1er décembre 2026. Niveau visé : WCAG 2.2 AA.

## Résultats

| Test | Portée | Résultat |
|---|---|---|
| axe-core 4.14 (WCAG 2.0, 2.1, 2.2 A et AA, bonnes pratiques) | 21 pages, à 1280 px et à 375 px | 0 erreur |
| axe sur les états interactifs | 5 étapes de l'agenda, erreurs de formulaire, menu mobile, recherche, panneau « Aa », FAQ ouvertes | 0 erreur |
| Lighthouse 13.6, mobile | accueil, page soin, rendez-vous | accessibilité 100, bonnes pratiques 100, SEO 100 ; performance 100 / 99 / 100 |
| Lighthouse 13.6, ordinateur | accueil, page soin, rendez-vous | 100 / 100 / 100 / 100 |
| Titres | 15 pages | un seul `h1` par page, aucun niveau sauté |
| Images | toutes les pages | chaque image a un `alt` (vide si décorative) |
| Débordement horizontal | 14 pages à 375 px, texte normal et très grand | aucun |
| Données structurées | 25 pages | JSON valide : MedicalClinic, Person, Article, FAQPage, BreadcrumbList |
| Lecteur d'écran NVDA | parcours ci-dessous, dont un rendez-vous complet | aucun blocage |

## Corrections faites pendant l'audit

- Le texte « avis fictif » dans le bloc vert final avait un contraste de 1,3:1. Il est passé à plus de 7:1.
- Le bouton flottant et la barre mobile restaient atteignables au clavier quand ils étaient invisibles. Ils sont maintenant masqués aussi pour le clavier.
- Le bouton flottant n'était dans aucun repère de page. Il est dans une navigation « Actions rapides ».
- Un bloc qui reçoit le focus clavier s'affiche immédiatement, sans attendre l'animation d'apparition.
- La page rendez-vous décalait sa mise en page au chargement (CLS 0,49). Elle s'affiche maintenant sans décalage (CLS 0).
- Polices limitées au latin, préchargées et sans saut à l'affichage (CLS 0 sur toutes les pages testées).
- Ajout des données structurées `MedicalClinic` sur l'accueil et d'une image de partage (Open Graph) sur toutes les pages.

## Test au lecteur d'écran NVDA (fait, sans blocage)

À faire sur un PC Windows avec NVDA (gratuit) et Chrome ou Edge, sur le site construit (`npm run build` puis `npm run preview`), **sans regarder l'écran**.

1. Accueil : touche `H` pour parcourir les titres. Il doit y en avoir un seul de niveau 1, puis des niveaux 2 dans l'ordre de la page.
2. Touche `D` pour passer d'un repère à l'autre : bannière, navigation, contenu principal, actions rapides, pied de page.
3. « Quel soin pour moi ? » : changer « mal au dos » en « du stress ». La nouvelle réponse doit être annoncée.
4. Menu mobile (fenêtre étroite) : il s'ouvre, Échap le ferme, et le focus revient sur « Menu ».
5. Recherche : taper « sommeil ». Le nombre de résultats doit être annoncé.
6. Panneau « Aa » : choisir « Très grande ». Le panneau doit être annoncé comme une boîte de dialogue, et chaque choix comme un bouton radio.
7. **Prendre un rendez-vous complet** depuis la page Ostéopathie :
   - chaque étape annonce son titre quand elle s'affiche ;
   - les jours sont lus avec leur date complète et leur état (« 3 créneaux disponibles », « cabinet fermé ») ;
   - le nombre de créneaux du jour est annoncé ;
   - chaque créneau est lu en entier (« Mercredi 2 décembre, 11 h 15, avec Élise Martin, disponible ») ;
   - une erreur dans les coordonnées est lue avec le champ concerné ;
   - dans le récapitulatif, chaque mot souligné se lit « …, modifier » ;
   - l'écran de confirmation est annoncé.
8. Contact : envoyer le formulaire vide. Le focus va sur le premier champ en erreur, et le message d'erreur est lu.
9. Tarifs : `T` pour atteindre le tableau, puis parcourir les cellules avec `Ctrl+Alt+flèches`. Les en-têtes doivent être lus.

Noter chaque point bloquant, puis mettre à jour la déclaration d'accessibilité (`src/pages/accessibilite/index.astro`) : passer à « totalement conforme » si rien ne bloque.
