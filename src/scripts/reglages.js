const racine = document.documentElement;
const CLE = 'seve-reglages';

const lire = (cle) => {
  try {
    return localStorage.getItem(cle);
  } catch {
    return null;
  }
};
const ecrire = (cle, valeur) => {
  try {
    if (valeur === null) localStorage.removeItem(cle);
    else localStorage.setItem(cle, valeur);
  } catch {}
};

const lireReglages = () => {
  try {
    return JSON.parse(lire(CLE)) ?? {};
  } catch {
    return {};
  }
};

function appliquer(reglages) {
  if (reglages.taille && reglages.taille !== 'normal') racine.dataset.taille = reglages.taille;
  else delete racine.dataset.taille;
  if (reglages.espacement === 'large') racine.dataset.espacement = 'large';
  else delete racine.dataset.espacement;
  if (reglages.mouvement === 'reduit') {
    racine.dataset.mouvement = 'reduit';
    document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('visible'));
    document.querySelectorAll('[data-parallaxe], [data-efface]').forEach((el) => {
      el.style.transform = '';
      el.style.opacity = '';
    });
  } else {
    delete racine.dataset.mouvement;
  }
}

export function initReglages() {
  const bloc = document.querySelector('[data-reglages]');
  if (!bloc) return;
  const bouton = bloc.querySelector('[data-reglages-bouton]');
  const panneau = bloc.querySelector('[data-reglages-panneau]');

  const synchroniser = () => {
    const reglages = lireReglages();
    const valeurs = {
      taille: reglages.taille ?? 'normal',
      espacement: reglages.espacement ?? 'normal',
      mouvement: reglages.mouvement ?? 'systeme',
    };
    panneau.querySelectorAll('[data-reglage]').forEach((input) => {
      input.checked = valeurs[input.dataset.reglage] === input.value;
    });
  };

  const ouvrir = () => {
    synchroniser();
    panneau.hidden = false;
    bouton.setAttribute('aria-expanded', 'true');
    panneau.querySelector('input:checked')?.focus();
  };
  const fermer = (rendreFocus = true) => {
    if (panneau.hidden) return;
    panneau.hidden = true;
    bouton.setAttribute('aria-expanded', 'false');
    if (rendreFocus) bouton.focus();
  };

  bouton.addEventListener('click', () => (panneau.hidden ? ouvrir() : fermer()));
  bloc.querySelector('[data-reglages-fermer]').addEventListener('click', () => fermer());
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panneau.hidden) fermer();
  });
  document.addEventListener('click', (e) => {
    if (!panneau.hidden && !bloc.contains(e.target)) fermer(false);
  });
  bloc.addEventListener('focusout', (e) => {
    if (!panneau.hidden && e.relatedTarget && !bloc.contains(e.relatedTarget)) fermer(false);
  });

  panneau.addEventListener('change', (e) => {
    const input = e.target;
    const nom = input.dataset.reglage;
    if (!nom) return;
    const reglages = { ...lireReglages(), [nom]: input.value };
    ecrire(CLE, JSON.stringify(reglages));
    appliquer(reglages);
  });

  bloc.querySelector('[data-reglages-reinitialiser]').addEventListener('click', () => {
    ecrire(CLE, null);
    appliquer({});
    synchroniser();
  });

}
