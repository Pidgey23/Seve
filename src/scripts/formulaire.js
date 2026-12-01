const messages = {
  valueMissing: (libelle) => `Indiquez ${libelle}.`,
  typeMismatch: () => "L'adresse e-mail doit ressembler à nom@exemple.be.",
  patternMismatch: () => 'Le numéro doit compter au moins 9 chiffres.',
  tooShort: (libelle, champ) => `${libelle.charAt(0).toUpperCase()}${libelle.slice(1)} doit compter au moins ${champ.minLength} caractères.`,
};

function erreurPour(champ) {
  if (champ.type === 'tel' && champ.value.trim()) {
    champ.setCustomValidity(champ.value.replace(/\D/g, '').length < 9 ? 'tel' : '');
  }
  const v = champ.validity;
  if (v.customError && champ.type === 'tel') return messages.patternMismatch();
  if (v.valid) return '';
  const libelle = champ.dataset.libelle || 'ce champ';
  if (champ.type === 'checkbox' && v.valueMissing) return champ.dataset.erreur || 'Cochez cette case pour continuer.';
  for (const cle of Object.keys(messages)) if (v[cle]) return messages[cle](libelle, champ);
  return 'Vérifiez ce champ.';
}

function afficherErreur(champ, texte) {
  const id = `${champ.id}-erreur`;
  const zone = document.getElementById(id);
  if (!zone) return;
  zone.textContent = texte;
  zone.hidden = !texte;
  champ.setAttribute('aria-invalid', texte ? 'true' : 'false');
}

export function valider(formulaire) {
  const champs = [...formulaire.querySelectorAll('input, select, textarea')].filter((c) => c.willValidate);
  let premier = null;
  champs.forEach((champ) => {
    const texte = erreurPour(champ);
    afficherErreur(champ, texte);
    if (texte && !premier) premier = champ;
  });
  if (premier) premier.focus();
  return !premier;
}

export function initFormulaires() {
  document.querySelectorAll('[data-formulaire]').forEach((formulaire) => {
    formulaire.setAttribute('novalidate', '');
    const statut = formulaire.parentElement.querySelector('[data-formulaire-statut]');

    formulaire.querySelectorAll('input, select, textarea').forEach((champ) => {
      champ.addEventListener('blur', () => {
        if (champ.getAttribute('aria-invalid') === 'true') afficherErreur(champ, erreurPour(champ));
      });
    });

    formulaire.addEventListener('submit', async (evenement) => {
      evenement.preventDefault();
      if (!valider(formulaire)) return;
      const bouton = formulaire.querySelector('[type="submit"]');
      const adresse = formulaire.dataset.formspree;
      let reussi = true;
      if (adresse) {
        bouton.disabled = true;
        try {
          const reponse = await fetch(adresse, { method: 'POST', body: new FormData(formulaire), headers: { Accept: 'application/json' } });
          reussi = reponse.ok;
        } catch {
          reussi = false;
        }
        bouton.disabled = false;
      }
      if (!statut) return;
      const titre = statut.querySelector('h3');
      const texte = statut.querySelector('p');
      if (reussi) {
        titre.textContent = formulaire.dataset.succesTitre || 'Message envoyé.';
        texte.textContent = adresse
          ? formulaire.dataset.succesTexte || 'Le secrétariat vous répond rapidement.'
          : 'Mode démo : rien n’a été envoyé. Sur le vrai site, le secrétariat recevrait votre demande.';
        formulaire.reset();
      } else {
        titre.textContent = 'L’envoi n’a pas abouti.';
        texte.textContent = 'Réessayez dans un instant, ou appelez le secrétariat.';
      }
      statut.hidden = false;
      titre.focus();
    });
  });
}
