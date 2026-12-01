import { mouvementReduit } from './mouvement.js';

export function initEscalier() {
  const marches = document.querySelectorAll('[data-marche]');
  if (!marches.length) return;
  if (!('IntersectionObserver' in window) || mouvementReduit()) {
    marches.forEach((m) => m.classList.add('allumee'));
    return;
  }
  const observateur = new IntersectionObserver((entrees) => {
    entrees.forEach((entree) => {
      if (entree.isIntersecting || entree.boundingClientRect.top < 0) {
        entree.target.classList.add('allumee');
        observateur.unobserve(entree.target);
      }
    });
  }, { rootMargin: '0px 0px -45% 0px' });
  marches.forEach((m) => observateur.observe(m));
}
