import { mouvementReduit } from './mouvement.js';

export function initHero() {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  if (mouvementReduit()) return;

  const media = hero.querySelector('[data-parallaxe]');
  const contenu = hero.querySelector('[data-efface]');
  let attente = false;

  const animer = () => {
    attente = false;
    const rect = hero.getBoundingClientRect();
    if (rect.bottom < 0) return;
    const progression = Math.min(Math.max(-rect.top / rect.height, 0), 1);
    if (media) media.style.transform = `translate3d(0, ${(-rect.top * 0.25).toFixed(1)}px, 0)`;
    if (contenu) {
      contenu.style.opacity = (1 - progression * 1.6).toFixed(3);
      contenu.style.transform = `translate3d(0, ${(progression * -40).toFixed(1)}px, 0)`;
    }
  };

  window.addEventListener('scroll', () => {
    if (attente) return;
    attente = true;
    requestAnimationFrame(animer);
  }, { passive: true });
  animer();
}
