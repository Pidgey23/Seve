export function initFlottant() {
  const flottant = document.querySelector('[data-flottant]');
  const barre = document.querySelector('[data-barre-mobile]');
  const pied = document.querySelector('.pied');
  const hero = document.querySelector('.hero');
  let piedVisible = false;

  const maj = () => {
    const seuil = hero ? hero.offsetHeight * 0.7 : 320;
    const apresHero = window.scrollY > seuil;
    flottant?.classList.toggle('est-visible', apresHero && !piedVisible);
    barre?.classList.toggle('est-visible', apresHero);
  };

  if (pied && 'IntersectionObserver' in window) {
    new IntersectionObserver((entrees) => {
      piedVisible = entrees[0].isIntersecting;
      maj();
    }, { rootMargin: '0px 0px -15% 0px' }).observe(pied);
  }

  let attente = false;
  window.addEventListener('scroll', () => {
    if (attente) return;
    attente = true;
    requestAnimationFrame(() => {
      attente = false;
      maj();
    });
  }, { passive: true });
  maj();
}
