export function initEntete() {
  const entete = document.querySelector('[data-entete]');
  const menu = document.getElementById('menu-mobile');
  const ouvrir = document.querySelector('[data-menu-ouvrir]');
  const fermer = document.querySelector('[data-menu-fermer]');
  if (!entete) return;

  let attente = false;
  const majDefile = () => {
    attente = false;
    entete.classList.toggle('entete--defile', window.scrollY > 40);
  };
  window.addEventListener('scroll', () => {
    if (attente) return;
    attente = true;
    requestAnimationFrame(majDefile);
  }, { passive: true });
  majDefile();

  if (!menu || !ouvrir) return;

  ouvrir.addEventListener('click', () => {
    menu.showModal();
    ouvrir.setAttribute('aria-expanded', 'true');
    document.documentElement.style.overflow = 'hidden';
  });

  fermer?.addEventListener('click', () => menu.close());

  menu.addEventListener('close', () => {
    ouvrir.setAttribute('aria-expanded', 'false');
    document.documentElement.style.overflow = '';
    ouvrir.focus();
  });

  menu.addEventListener('click', (evenement) => {
    if (evenement.target.closest('a')) menu.close();
  });

  window.matchMedia('(min-width: 1081px)').addEventListener('change', (requete) => {
    if (requete.matches && menu.open) menu.close();
  });
}
