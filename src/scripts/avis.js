export function initAvis() {
  const section = document.querySelector('[data-avis]');
  if (!section) return;
  const items = [...section.querySelectorAll('[data-avis-item]')];
  const points = [...section.querySelectorAll('[data-avis-point]')];
  const piste = section.querySelector('[data-avis-piste]');
  const numero = section.querySelector('[data-avis-numero]');
  const n = items.length;
  if (n < 2) return;

  section.classList.add('avis--carrousel');
  section.querySelector('[data-avis-commandes]').hidden = false;
  let actif = 0;

  const afficher = (cible, sens) => {
    const suivant = (cible + n) % n;
    if (suivant === actif) return;
    items.forEach((item, i) => {
      item.classList.toggle('est-actif', i === suivant);
      item.classList.toggle('sort-gauche', i === actif && sens > 0);
      item.inert = i !== suivant;
    });
    points.forEach((point, i) => {
      if (i === suivant) point.setAttribute('aria-current', 'true');
      else point.removeAttribute('aria-current');
    });
    numero.textContent = String(suivant + 1);
    actif = suivant;
  };

  items.forEach((item, i) => { item.inert = i !== 0; });

  section.querySelector('[data-avis-prec]').addEventListener('click', () => afficher(actif - 1, -1));
  section.querySelector('[data-avis-suiv]').addEventListener('click', () => afficher(actif + 1, 1));
  points.forEach((point, i) => point.addEventListener('click', () => afficher(i, i > actif ? 1 : -1)));

  section.addEventListener('keydown', (e) => {
    if (!e.target.closest('button')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); afficher(actif + 1, 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); afficher(actif - 1, -1); }
  });

  // Glissement au doigt (pas à la souris, pour garder la sélection de texte).
  let depart = null;
  piste.addEventListener('pointerdown', (e) => {
    depart = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY };
  });
  piste.addEventListener('pointerup', (e) => {
    if (!depart) return;
    const dx = e.clientX - depart.x;
    const dy = e.clientY - depart.y;
    depart = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) afficher(actif + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  piste.addEventListener('pointercancel', () => { depart = null; });
}
