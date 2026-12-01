const fleche = '<svg class="icone" aria-hidden="true" focusable="false"><use href="#i-fleche"></use></svg>';

export function initOrientation() {
  const formulaire = document.querySelector('[data-orientation]');
  const repli = document.querySelector('[data-orientation-repli]');
  const sortie = document.querySelector('[data-orientation-reponse]');
  const source = document.querySelector('[data-orientation-donnees]');
  if (!formulaire || !sortie || !source) return;

  const { reponses, noms, base } = JSON.parse(source.textContent);
  formulaire.hidden = false;
  if (repli) repli.hidden = true;

  const choisir = (situation, duree, objectif) => {
    const options = reponses[situation] ?? {};
    return options[objectif] ?? options[duree] ?? options.defaut;
  };

  const afficher = () => {
    const donnees = new FormData(formulaire);
    const reponse = choisir(donnees.get('situation'), donnees.get('duree'), donnees.get('objectif'));
    if (!reponse) return;
    const actions = reponse.soins
      .map((soin, i) => {
        const nom = noms[soin].toLowerCase();
        const rdv = `${base}rendez-vous/?soin=${soin}`;
        return i === 0
          ? `<a class="btn" href="${rdv}">Prendre rendez-vous en ${nom}</a><a class="lien-fleche" href="${base}soins/${soin}/">Découvrir le soin${fleche}</a>`
          : `<a class="lien-fleche" href="${base}soins/${soin}/">Voir aussi : ${nom}${fleche}</a>`;
      })
      .join('');
    sortie.innerHTML = '';
    const p = document.createElement('p');
    p.textContent = reponse.texte;
    const div = document.createElement('div');
    div.className = 'orientation__actions';
    div.innerHTML = actions;
    sortie.append(p, div);
  };

  formulaire.addEventListener('change', afficher);
  formulaire.addEventListener('submit', (e) => e.preventDefault());
  afficher();
  sortie.setAttribute('aria-live', 'polite');
}
