export function initPlan() {
  const plan = document.querySelector('[data-plan]');
  if (!plan) return;
  const pieces = [...plan.querySelectorAll('[data-piece]')];
  const etapes = [...plan.querySelectorAll('[data-etape]')];

  const activer = (index) => {
    pieces.forEach((p, i) => {
      p.classList.toggle('dessinee', i <= index);
      p.classList.toggle('active', i === index);
    });
    etapes.forEach((e, i) => e.classList.toggle('active', i === index));
  };

  activer(0);
  if (!('IntersectionObserver' in window)) {
    pieces.forEach((p) => p.classList.add('dessinee'));
    return;
  }

  let observateur;
  const surveiller = () => {
    observateur?.disconnect();
    const mobile = window.matchMedia('(max-width: 860px)').matches;
    observateur = new IntersectionObserver((entrees) => {
      entrees.forEach((entree) => {
        if (entree.isIntersecting) activer(etapes.indexOf(entree.target));
      });
    }, { rootMargin: mobile ? '-70% 0px -28% 0px' : '-48% 0px -50% 0px' });
    etapes.forEach((e) => observateur.observe(e));
  };
  surveiller();
  window.matchMedia('(max-width: 860px)').addEventListener('change', surveiller);
  etapes.forEach((e, i) => e.addEventListener('focusin', () => activer(i)));
}
