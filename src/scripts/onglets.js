export function initOnglets() {
  const groupe = document.querySelector('[data-onglets]');
  const liste = document.querySelector('[data-articles]');
  const annonce = document.querySelector('[data-onglets-annonce]');
  if (!groupe || !liste) return;
  groupe.hidden = false;

  const boutons = [...groupe.querySelectorAll('button')];
  const lignes = [...liste.querySelectorAll('[data-soin]')];

  const appliquer = (valeur, depuisClic) => {
    let visibles = 0;
    boutons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.valeur === valeur)));
    lignes.forEach((l) => {
      const garder = valeur === 'tous' || l.dataset.soin === valeur;
      l.hidden = !garder;
      if (garder) {
        visibles += 1;
        l.classList.add('visible');
      }
    });
    if (depuisClic && annonce) annonce.textContent = `${visibles} conseil${visibles > 1 ? 's' : ''} affiché${visibles > 1 ? 's' : ''}`;
    const url = new URL(window.location.href);
    if (valeur === 'tous') url.searchParams.delete('soin');
    else url.searchParams.set('soin', valeur);
    window.history.replaceState(null, '', url);
  };

  boutons.forEach((b) => b.addEventListener('click', () => appliquer(b.dataset.valeur, true)));

  const depart = new URL(window.location.href).searchParams.get('soin');
  if (depart && boutons.some((b) => b.dataset.valeur === depart)) appliquer(depart, false);
}
