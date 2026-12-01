const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const JOURS_COURTS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const TAUX_PRIS = 42;
const DELAI_MINIMUM = 60;

export function maintenantBruxelles(date = new Date()) {
  const morceaux = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Brussels',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value]),
  );
  return {
    iso: `${morceaux.year}-${morceaux.month}-${morceaux.day}`,
    minutes: Number(morceaux.hour) * 60 + Number(morceaux.minute),
  };
}

const versDate = (iso) => {
  const [a, m, j] = iso.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, j));
};
const versIso = (date) => date.toISOString().slice(0, 10);

export function decrireJour(iso) {
  const d = versDate(iso);
  return {
    iso,
    jourSemaine: JOURS[d.getUTCDay()],
    jourCourt: JOURS_COURTS[d.getUTCDay()],
    numero: d.getUTCDate(),
    mois: MOIS[d.getUTCMonth()],
    moisCourt: MOIS_COURTS[d.getUTCMonth()],
    long: `${JOURS[d.getUTCDay()]} ${d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`,
  };
}

export function heureTexte(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, '0')}`;
}

const enMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

function hachage(texte) {
  let h = 0x811c9dc5;
  for (let i = 0; i < texte.length; i += 1) {
    h ^= texte.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export const estPris = (iso, praticien, minutes) => hachage(`${iso}|${praticien}|${minutes}`) % 100 < TAUX_PRIS;

function enConge(agenda, praticien, iso) {
  return (agenda.conges[praticien] ?? []).some(([debut, fin]) => iso >= debut && iso <= fin);
}

export function prochainsJours(nombre, maintenant) {
  const jours = [];
  const d = versDate(maintenant.iso);
  while (jours.length < nombre) {
    if (d.getUTCDay() !== 0) jours.push(versIso(d));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return jours;
}

function creneauxPraticien(agenda, praticien, iso, maintenant) {
  const plages = agenda.praticiens[praticien.id]?.jours[decrireJour(iso).jourSemaine] ?? [];
  const liste = [];
  plages.forEach((plage) => {
    const [debut, fin] = plage.split('-').map(enMinutes);
    for (let t = debut; t + praticien.duree <= fin; t += praticien.duree) {
      if (iso === maintenant.iso && t < maintenant.minutes + DELAI_MINIMUM) continue;
      liste.push({ minutes: t, praticien: praticien.id, pris: estPris(iso, praticien.id, t) });
    }
  });
  return liste;
}

export function creneauxDuJour(agenda, praticiens, iso, maintenant) {
  if (agenda.fermetures.includes(iso)) return { statut: 'ferme', creneaux: [] };
  const presents = praticiens.filter((p) => agenda.praticiens[p.id]?.jours[decrireJour(iso).jourSemaine] && !enConge(agenda, p.id, iso));
  if (!presents.length) {
    const absentsEnConge = praticiens.some((p) => agenda.praticiens[p.id]?.jours[decrireJour(iso).jourSemaine] && enConge(agenda, p.id, iso));
    return { statut: absentsEnConge ? 'conge' : 'absent', creneaux: [] };
  }

  const parHeure = new Map();
  presents.forEach((p) => {
    creneauxPraticien(agenda, p, iso, maintenant).forEach((c) => {
      const existant = parHeure.get(c.minutes);
      if (!existant || (existant.pris && !c.pris)) parHeure.set(c.minutes, c);
    });
  });
  const creneaux = [...parHeure.values()].sort((a, b) => a.minutes - b.minutes);
  if (!creneaux.length) return { statut: 'passe', creneaux };
  const libres = creneaux.filter((c) => !c.pris).length;
  return { statut: libres ? 'ouvert' : 'complet', creneaux, libres };
}
