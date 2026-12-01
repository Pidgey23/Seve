import { mouvementReduit } from '../mouvement.js';
import { creneauxDuJour, decrireJour, heureTexte, maintenantBruxelles, prochainsJours } from './creneaux.js';
import { valider } from '../formulaire.js';

const CLE_BROUILLON = 'seve-rdv';
const NOMBRE_JOURS = 14;
const ETATS = {
  ferme: 'cabinet fermé',
  absent: 'pas de consultation',
  conge: 'en congé',
  complet: 'complet',
  passe: 'terminé',
};

const lireBrouillon = () => {
  try {
    return JSON.parse(sessionStorage.getItem(CLE_BROUILLON)) ?? {};
  } catch {
    return {};
  }
};
const ecrireBrouillon = (donnees) => {
  try {
    sessionStorage.setItem(CLE_BROUILLON, JSON.stringify(donnees));
  } catch {}
};
const effacerBrouillon = () => {
  try {
    sessionStorage.removeItem(CLE_BROUILLON);
  } catch {}
};

export function initAgenda() {
  const racine = document.querySelector('[data-agenda]');
  if (!racine) return;
  const { agenda, soins, praticiens } = JSON.parse(racine.querySelector('[data-agenda-donnees]').textContent);
  const formulaire = racine.querySelector('[data-agenda-formulaire]');
  const progression = racine.querySelector('[data-progression]');
  const boutonsEtapes = [...progression.querySelectorAll('[data-aller]')];
  const etapes = [...formulaire.querySelectorAll('[data-etape]')];
  const blocPraticiens = formulaire.querySelector('[data-bloc-praticiens]');
  const zoneJours = formulaire.querySelector('[data-jours]');
  const zoneCreneaux = formulaire.querySelector('[data-creneaux]');
  const resumeSoin = formulaire.querySelector('[data-resume-soin]');
  const resumeJour = formulaire.querySelector('[data-resume-jour]');
  const legendeCreneaux = formulaire.querySelector('[data-legende-creneaux]');
  const recap = formulaire.querySelector('[data-recap]');
  const confirmation = racine.querySelector('[data-confirmation]');

  formulaire.hidden = false;
  progression.hidden = false;
  formulaire.setAttribute('novalidate', '');

  const etat = { etape: 0, soin: '', praticien: '', jour: '', creneau: null, maxAtteinte: 0 };
  const maintenant = maintenantBruxelles();
  const jours = prochainsJours(NOMBRE_JOURS, maintenant);

  const soinParId = (id) => soins.find((s) => s.id === id);
  const praticienParId = (id) => praticiens.find((p) => p.id === id);
  const praticiensChoisis = () => (etat.praticien ? [praticienParId(etat.praticien)] : praticiens.filter((p) => p.soin === etat.soin));

  const sauver = () => {
    const nom = formulaire.querySelector('#rdv-nom')?.value ?? '';
    ecrireBrouillon({ soin: etat.soin, praticien: etat.praticien, jour: etat.jour, creneau: etat.creneau, nom });
  };

  const erreur = (index, texte) => {
    const zone = etapes[index].querySelector('[data-erreur]');
    if (!zone) return;
    zone.textContent = texte;
    zone.hidden = !texte;
  };

  const majProgression = () => {
    boutonsEtapes.forEach((b, i) => {
      b.disabled = i > etat.maxAtteinte || i === etat.etape;
      if (i === etat.etape) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
  };

  const montrer = (index, focus = true) => {
    etat.etape = index;
    etat.maxAtteinte = Math.max(etat.maxAtteinte, index);
    etapes.forEach((e, i) => (e.hidden = i !== index));
    majProgression();
    if (index === 1) dessinerJours();
    if (index === 2) dessinerCreneaux();
    if (index === 4) dessinerRecap();
    if (focus) {
      const titre = etapes[index].querySelector('.etape__titre');
      titre.focus({ preventScroll: true });
      progression.scrollIntoView({ block: 'start', behavior: mouvementReduit() ? 'auto' : 'smooth' });
    }
  };

  const filtrerPraticiens = () => {
    blocPraticiens.hidden = !etat.soin;
    let garde = false;
    blocPraticiens.querySelectorAll('[data-praticien-de]').forEach((option) => {
      const visible = option.dataset.praticienDe === etat.soin;
      option.hidden = !visible;
      const input = option.querySelector('input');
      if (input.checked && visible) garde = true;
    });
    if (!garde) {
      etat.praticien = '';
      blocPraticiens.querySelector('input[value=""]').checked = true;
    }
  };

  function dessinerJours() {
    const soin = soinParId(etat.soin);
    const p = etat.praticien ? praticienParId(etat.praticien) : null;
    resumeSoin.textContent = `${soin.nom}${p ? `, avec ${p.nom}` : ', avec le premier praticien disponible'}. Les 14 prochains jours ouvrables :`;
    const grille = document.createElement('div');
    grille.className = 'jours__grille';
    let selectionValide = false;
    jours.forEach((iso) => {
      const info = decrireJour(iso);
      const resultat = creneauxDuJour(agenda, praticiensChoisis(), iso, maintenant);
      const dispo = resultat.statut === 'ouvert';
      const label = document.createElement('label');
      label.className = `jour${dispo ? '' : ' jour--indisponible'}`;
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'jour';
      input.value = iso;
      input.className = 'visuellement-cache';
      input.disabled = !dispo;
      if (dispo && iso === etat.jour) {
        input.checked = true;
        selectionValide = true;
      }
      const etatTexte = dispo ? `${resultat.libres} créneau${resultat.libres > 1 ? 'x' : ''}` : ETATS[resultat.statut];
      label.innerHTML = `<span class="jour__court" aria-hidden="true">${info.jourCourt}</span><span class="jour__numero" aria-hidden="true">${info.numero}</span><span class="jour__mois" aria-hidden="true">${info.moisCourt}</span><span class="jour__etat" aria-hidden="true">${etatTexte}</span><span class="visuellement-cache">${info.long}, ${dispo ? `${etatTexte} disponible${resultat.libres > 1 ? 's' : ''}` : etatTexte}</span>`;
      label.prepend(input);
      grille.append(label);
    });
    if (!selectionValide) etat.jour = '';
    zoneJours.replaceChildren(grille);
  }

  function dessinerCreneaux() {
    const info = decrireJour(etat.jour);
    const resultat = creneauxDuJour(agenda, praticiensChoisis(), etat.jour, maintenant);
    resumeJour.textContent = `${info.long.charAt(0).toUpperCase()}${info.long.slice(1)} : ${resultat.libres ?? 0} créneau${(resultat.libres ?? 0) > 1 ? 'x' : ''} disponible${(resultat.libres ?? 0) > 1 ? 's' : ''} ce jour-là.`;
    legendeCreneaux.textContent = `Choisissez un créneau le ${info.long}`;
    const groupes = [
      { titre: 'Matin', liste: resultat.creneaux.filter((c) => c.minutes < 12 * 60) },
      { titre: 'Après-midi', liste: resultat.creneaux.filter((c) => c.minutes >= 12 * 60) },
    ].filter((g) => g.liste.length);
    let selectionValide = false;
    const contenu = groupes.map((g) => {
      const bloc = document.createElement('div');
      bloc.className = 'creneaux__groupe';
      const titre = document.createElement('p');
      titre.className = 'creneaux__titre';
      titre.textContent = g.titre;
      const liste = document.createElement('div');
      liste.className = 'creneaux__liste';
      g.liste.forEach((c) => {
        const p = praticienParId(c.praticien);
        const label = document.createElement('label');
        label.className = `creneau${c.pris ? ' creneau--pris' : ''}`;
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'creneau';
        input.value = `${c.minutes}|${c.praticien}`;
        input.className = 'visuellement-cache';
        input.disabled = c.pris;
        if (!c.pris && etat.creneau && etat.creneau.minutes === c.minutes && etat.creneau.praticien === c.praticien) {
          input.checked = true;
          selectionValide = true;
        }
        const complet = `${info.long}, ${heureTexte(c.minutes)}, avec ${p.nom}, ${c.pris ? 'déjà pris' : 'disponible'}`;
        label.innerHTML = `<span class="creneau__heure" aria-hidden="true">${heureTexte(c.minutes)}</span>${c.pris ? '<span class="creneau__etat" aria-hidden="true">pris</span>' : ''}<span class="visuellement-cache">${complet}</span>`;
        label.prepend(input);
        liste.append(label);
      });
      bloc.append(titre, liste);
      return bloc;
    });
    if (!selectionValide) etat.creneau = null;
    zoneCreneaux.replaceChildren(...contenu);
  }

  function dessinerRecap() {
    const soin = soinParId(etat.soin);
    const p = praticienParId(etat.creneau.praticien);
    const info = decrireJour(etat.jour);
    const premiere = formulaire.querySelector('input[name="premiere"]:checked')?.value === 'oui';
    const tel = formulaire.querySelector('#rdv-tel').value.trim();
    const email = formulaire.querySelector('#rdv-email').value.trim();
    const trou = (texte, etape) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'recap__trou';
      b.dataset.aller = String(etape);
      b.textContent = texte;
      b.setAttribute('aria-label', `${texte}, modifier`);
      return b;
    };
    recap.replaceChildren(
      'Je demande une ',
      trou(premiere ? 'première séance' : 'séance de suivi', 3),
      ` ${/^[aeiouyéèh]/i.test(soin.nom) ? "d'" : 'de '}`,
      trou(soin.nom.toLowerCase(), 0),
      ' avec ',
      trou(p.nom, 0),
      ', le ',
      trou(`${info.long} à ${heureTexte(etat.creneau.minutes)}`, 1),
      '. Le secrétariat me répond au ',
      trou(tel, 3),
      ' ou à ',
      trou(email, 3),
      '.',
    );
    formulaire.querySelector('[data-champ-date]').value = etat.jour;
    formulaire.querySelector('[data-champ-heure]').value = heureTexte(etat.creneau.minutes);
    formulaire.querySelector('[data-champ-attribue]').value = p.nom;
  }

  const suivant = () => {
    const i = etat.etape;
    if (i === 0 && !etat.soin) {
      erreur(0, 'Choisissez un soin pour continuer.');
      formulaire.querySelector('input[name="soin"]').focus();
      return;
    }
    if (i === 1 && !etat.jour) {
      erreur(1, 'Choisissez un jour disponible pour continuer.');
      formulaire.querySelector('input[name="jour"]:not(:disabled)')?.focus();
      return;
    }
    if (i === 2 && !etat.creneau) {
      erreur(2, 'Choisissez un créneau disponible pour continuer.');
      formulaire.querySelector('input[name="creneau"]:not(:disabled)')?.focus();
      return;
    }
    if (i === 3 && !valider(formulaire.querySelector('[data-coordonnees]'))) return;
    erreur(i, '');
    montrer(i + 1);
    sauver();
  };

  formulaire.addEventListener('change', (evenement) => {
    const cible = evenement.target;
    if (cible.name === 'soin') {
      etat.soin = cible.value;
      etat.jour = '';
      etat.creneau = null;
      etat.maxAtteinte = 0;
      filtrerPraticiens();
      erreur(0, '');
    }
    if (cible.name === 'praticien') {
      etat.praticien = cible.value;
      etat.jour = '';
      etat.creneau = null;
      etat.maxAtteinte = 0;
    }
    if (cible.name === 'jour') {
      etat.jour = cible.value;
      etat.creneau = null;
      etat.maxAtteinte = 1;
      erreur(1, '');
    }
    if (cible.name === 'creneau') {
      const [minutes, praticien] = cible.value.split('|');
      etat.creneau = { minutes: Number(minutes), praticien };
      etat.maxAtteinte = 2;
      erreur(2, '');
    }
    majProgression();
    sauver();
  });

  formulaire.addEventListener('click', (evenement) => {
    if (evenement.target.closest('[data-suivant]')) suivant();
    const retour = evenement.target.closest('.recap__trou');
    if (retour) montrer(Number(retour.dataset.aller));
  });

  progression.addEventListener('click', (evenement) => {
    const bouton = evenement.target.closest('[data-aller]');
    if (bouton && !bouton.disabled) montrer(Number(bouton.dataset.aller));
  });

  formulaire.addEventListener('keydown', (evenement) => {
    if (evenement.key === 'Enter' && evenement.target.matches('input:not([type="checkbox"]):not([type="radio"])') && etat.etape < 4) {
      evenement.preventDefault();
      suivant();
    }
  });

  formulaire.addEventListener('submit', async (evenement) => {
    evenement.preventDefault();
    if (etat.etape !== 4) return;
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
    if (!reussi) {
      erreur(4, '');
      const zone = etapes[4].querySelector('.etape__aide');
      zone.textContent = 'L’envoi n’a pas abouti. Réessayez dans un instant, ou appelez le secrétariat.';
      return;
    }
    effacerBrouillon();
    formulaire.hidden = true;
    progression.hidden = true;
    confirmation.hidden = false;
    confirmation.querySelector('[data-confirmation-demo]').hidden = Boolean(adresse);
    confirmation.querySelector('.etape__titre').focus();
  });

  const parametres = new URLSearchParams(window.location.search);
  const brouillon = lireBrouillon();
  const praticienUrl = praticienParId(parametres.get('praticien') ?? '');
  const soinUrl = praticienUrl?.soin ?? (soinParId(parametres.get('soin') ?? '') ? parametres.get('soin') : '');
  const depart = soinUrl
    ? { soin: soinUrl, praticien: praticienUrl?.id ?? '' }
    : { soin: brouillon.soin ?? '', praticien: brouillon.praticien ?? '', jour: brouillon.jour ?? '', creneau: brouillon.creneau ?? null };

  if (depart.soin && soinParId(depart.soin)) {
    etat.soin = depart.soin;
    formulaire.querySelector(`input[name="soin"][value="${depart.soin}"]`).checked = true;
    filtrerPraticiens();
    if (depart.praticien && praticienParId(depart.praticien)?.soin === depart.soin) {
      etat.praticien = depart.praticien;
      formulaire.querySelector(`input[name="praticien"][value="${depart.praticien}"]`).checked = true;
    }
    etat.jour = depart.jour ?? '';
    etat.creneau = depart.creneau ?? null;
    if (!soinUrl) etat.maxAtteinte = etat.creneau ? 2 : etat.jour ? 1 : 0;
    if (brouillon.nom && !soinUrl) formulaire.querySelector('#rdv-nom').value = brouillon.nom;
    montrer(soinUrl ? 1 : 0, false);
  } else {
    montrer(0, false);
  }
}
