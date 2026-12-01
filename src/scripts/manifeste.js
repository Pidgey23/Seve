import { mouvementReduit as reduit } from './mouvement.js';

function compter(element) {
  const cible = Number(element.dataset.compteur);
  if (reduit() || cible < 10) {
    element.textContent = String(cible);
    return;
  }
  const depart = cible > 1000 ? cible - 40 : 0;
  const duree = 1400;
  const debut = performance.now();
  const etape = (maintenant) => {
    const t = Math.min((maintenant - debut) / duree, 1);
    const facteur = 1 - Math.pow(1 - t, 3);
    element.textContent = String(Math.round(depart + (cible - depart) * facteur));
    if (t < 1) requestAnimationFrame(etape);
  };
  requestAnimationFrame(etape);
}

export function initManifeste() {
  const section = document.querySelector('[data-manifeste]');
  if (!section) return;
  const mots = [...section.querySelectorAll('.manifeste__mot')];
  const phrase = section.querySelector('.manifeste__phrase');

  if (reduit()) {
    mots.forEach((m) => m.classList.add('allume'));
  } else {
    let attente = false;
    const maj = () => {
      attente = false;
      const rect = phrase.getBoundingClientRect();
      const h = window.innerHeight;
      const progression = Math.min(Math.max((h * 0.85 - rect.top) / (rect.height + h * 0.35), 0), 1);
      const allumes = Math.round(progression * mots.length);
      mots.forEach((m, i) => m.classList.toggle('allume', i < allumes));
    };
    window.addEventListener('scroll', () => {
      if (attente) return;
      attente = true;
      requestAnimationFrame(maj);
    }, { passive: true });
    maj();
  }

  const compteurs = section.querySelectorAll('[data-compteur]');
  if (!('IntersectionObserver' in window)) return;
  const observateur = new IntersectionObserver((entrees) => {
    entrees.forEach((entree) => {
      if (!entree.isIntersecting) return;
      compter(entree.target);
      observateur.unobserve(entree.target);
    });
  }, { threshold: 0.6 });
  compteurs.forEach((c) => observateur.observe(c));
}
