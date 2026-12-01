import styleLeaflet from 'leaflet/dist/leaflet.css?url';

const chargerStyle = () => new Promise((resolve, reject) => {
  if (document.querySelector(`link[href="${styleLeaflet}"]`)) return resolve();
  const lienStyle = document.createElement('link');
  lienStyle.rel = 'stylesheet';
  lienStyle.href = styleLeaflet;
  lienStyle.onload = () => resolve();
  lienStyle.onerror = reject;
  document.head.append(lienStyle);
});

const tuiles = {
  url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">contributeurs OpenStreetMap</a>',
};

export function initCarte() {
  const bloc = document.querySelector('[data-carte]');
  const bouton = document.querySelector('[data-carte-bouton]');
  if (!bloc || !bouton) return;

  bouton.addEventListener('click', async () => {
    bouton.disabled = true;
    bouton.textContent = 'Chargement du plan…';
    let L;
    try {
      [{ default: L }] = await Promise.all([import('leaflet'), chargerStyle()]);
    } catch {
      bouton.disabled = false;
      bouton.textContent = 'Réessayer d’afficher le plan';
      return;
    }
    const lat = Number(bloc.dataset.lat);
    const lng = Number(bloc.dataset.lng);
    document.querySelector('[data-carte-invite]')?.remove();

    const carte = L.map(bloc, { scrollWheelZoom: false }).setView([lat, lng], 16);
    L.tileLayer(tuiles.url, { maxZoom: 19, attribution: tuiles.attribution }).addTo(carte);

    const icone = L.divIcon({ className: 'marqueur-seve', iconSize: [22, 22] });
    L.marker([lat, lng], { icon: icone, title: bloc.dataset.etiquette, alt: bloc.dataset.etiquette, keyboard: true })
      .addTo(carte)
      .bindPopup(bloc.dataset.etiquette);
    bloc.setAttribute('role', 'region');
    bloc.setAttribute('aria-label', 'Plan d’accès au cabinet');
  });
}
