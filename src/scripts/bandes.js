export function initBandes() {
  document.querySelectorAll('[data-bandes]').forEach((liste) => {
    const bandes = [...liste.querySelectorAll('[data-bande]')];
    if (!bandes.length) return;
    const ouvrir = (cible) => bandes.forEach((b) => b.classList.toggle('est-ouverte', b === cible));
    ouvrir(bandes[0]);
    if (!('IntersectionObserver' in window)) {
      bandes.forEach((b) => b.classList.add('est-ouverte'));
      return;
    }
    const observateur = new IntersectionObserver((entrees) => {
      entrees.forEach((entree) => {
        if (entree.isIntersecting) ouvrir(entree.target);
      });
    }, { rootMargin: '-42% 0px -42% 0px' });
    bandes.forEach((b) => {
      observateur.observe(b);
      b.addEventListener('focusin', () => ouvrir(b));
    });
  });
}
