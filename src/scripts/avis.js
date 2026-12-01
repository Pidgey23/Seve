import { mouvementReduit } from './mouvement.js';

export function initAvis() {
  const section = document.querySelector('[data-avis]');
  if (!section) return;
  const items = [...section.querySelectorAll('[data-avis-item]')];
  const numero = section.querySelector('[data-avis-numero]');
  const progression = section.querySelector('[data-avis-progression]');
  const suivant = section.querySelector('[data-avis-suivant]');
  const n = items.length;

  if (mouvementReduit() || n < 2) {
    section.classList.add('avis--statique');
    return;
  }

  suivant.hidden = false;
  let actif = 0;

  const mesurer = () => {
    const rect = section.getBoundingClientRect();
    const parcours = rect.height - window.innerHeight;
    const p = parcours > 0 ? Math.min(Math.max(-rect.top / parcours, 0), 0.9999) : 0;
    return p * n;
  };

  let attente = false;
  const maj = () => {
    attente = false;
    const position = mesurer();
    const index = Math.floor(position);
    if (index !== actif) {
      actif = index;
      items.forEach((item, i) => item.classList.toggle('est-actif', i === actif));
      numero.textContent = String(actif + 1);
      suivant.textContent = '';
      suivant.append(actif === n - 1 ? 'Continuer' : 'Avis suivant');
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'icone');
      svg.setAttribute('aria-hidden', 'true');
      const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', '#i-fleche');
      svg.append(use);
      suivant.append(svg);
    }
    progression.style.transform = `scaleX(${(position - index).toFixed(3)})`;
  };

  window.addEventListener('scroll', () => {
    if (attente) return;
    attente = true;
    requestAnimationFrame(maj);
  }, { passive: true });

  suivant.addEventListener('click', () => {
    const rect = section.getBoundingClientRect();
    const parcours = rect.height - window.innerHeight;
    const haut = window.scrollY + rect.top;
    const cible = actif === n - 1 ? haut + rect.height : haut + ((actif + 1) / n) * parcours + 2;
    window.scrollTo({ top: cible, behavior: 'smooth' });
  });

  maj();
}
