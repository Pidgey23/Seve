let pagefind = null;

async function charger() {
  if (pagefind) return pagefind;
  const url = `${import.meta.env.BASE_URL}pagefind/pagefind.js`;
  pagefind = await import(/* @vite-ignore */ url);
  await pagefind.options({ excerptLength: 22 });
  pagefind.init();
  return pagefind;
}

export function initRecherche() {
  const dialogue = document.querySelector('[data-recherche]');
  if (!dialogue) return;
  const champ = dialogue.querySelector('[data-recherche-champ]');
  const statut = dialogue.querySelector('[data-recherche-statut]');
  const liste = dialogue.querySelector('[data-recherche-resultats]');
  let dernierOuvreur = null;

  const ouvrir = (ouvreur) => {
    dernierOuvreur = ouvreur ?? document.activeElement;
    dialogue.showModal();
    document.documentElement.style.overflow = 'hidden';
    champ.focus();
    charger().catch(() => {
      statut.textContent = 'La recherche n’est disponible que sur le site construit (npm run build, puis npm run preview).';
    });
  };

  document.addEventListener('click', (e) => {
    const bouton = e.target.closest('[data-recherche-ouvrir]');
    if (!bouton) return;
    const menu = document.getElementById('menu-mobile');
    if (menu?.open && menu.contains(bouton)) {
      menu.addEventListener('close', () => setTimeout(() => ouvrir(document.querySelector('[data-menu-ouvrir]')), 0), { once: true });
      menu.close();
      return;
    }
    ouvrir(bouton);
  });
  dialogue.querySelector('[data-recherche-fermer]').addEventListener('click', () => dialogue.close());
  dialogue.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    dernierOuvreur?.focus?.();
  });
  dialogue.querySelector('[data-recherche-formulaire]').addEventListener('submit', (e) => e.preventDefault());
  dialogue.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      dialogue.close();
    }
  });

  champ.addEventListener('input', async () => {
    const requete = champ.value.trim();
    if (!requete) {
      liste.replaceChildren();
      statut.textContent = '';
      return;
    }
    let moteur;
    try {
      moteur = await charger();
    } catch {
      return;
    }
    const recherche = await moteur.debouncedSearch(requete, {}, 250);
    if (!recherche) return;
    const resultats = await Promise.all(recherche.results.slice(0, 8).map((r) => r.data()));
    statut.textContent = recherche.results.length
      ? `${recherche.results.length} résultat${recherche.results.length > 1 ? 's' : ''} pour « ${requete} »`
      : `Aucun résultat pour « ${requete} ». Essayez un autre mot, ou appelez le secrétariat.`;
    liste.replaceChildren(
      ...resultats.map((r) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = r.url;
        const titre = document.createElement('span');
        titre.className = 'resultat__titre';
        titre.textContent = r.meta.title;
        const extrait = document.createElement('span');
        extrait.className = 'resultat__extrait';
        extrait.innerHTML = r.excerpt;
        a.append(titre, extrait);
        li.append(a);
        return li;
      }),
    );
  });
}
