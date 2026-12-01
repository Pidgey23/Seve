export const mouvementReduit = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.mouvement === 'reduit';
