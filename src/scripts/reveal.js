import { mouvementReduit } from './mouvement.js';

export function initReveal() {
  const elements = document.querySelectorAll('[data-reveal]');
  const reduit = mouvementReduit();
  if (reduit || !('IntersectionObserver' in window)) {
    elements.forEach((element) => element.classList.add('visible'));
    return;
  }
  const observateur = new IntersectionObserver((entrees) => {
    entrees.forEach((entree) => {
      if (!entree.isIntersecting) return;
      entree.target.classList.add('visible');
      observateur.unobserve(entree.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  elements.forEach((element) => observateur.observe(element));
}
