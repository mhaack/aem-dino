/**
 * dino-map — interactive world map of dinosaur finds ("Fundorte").
 * Countries with finds are tinted and marked with a dinosaur icon; selecting a country
 * (its area or marker) lists the dinosaurs found there as links above the map.
 *
 * Authoring: one row per country:
 *   | France (FRA) | <a href="/dinos/compsognathus/">Compsognathus</a>, <a …>Iguanodon</a> |
 * The ISO 3166-1 alpha-3 code in brackets links the row to its outline in
 * countries.geojson (next to this file). Rows without a known code are skipped.
 *
 * The map library (MapLibre GL JS, vendored in /scripts/vendor/maplibre-gl) loads only
 * when the block comes near the viewport.
 */
import { loadCSS, loadScript } from '../../scripts/aem.js';

const BASE = window.hlx?.codeBasePath || '';
const LIB = `${BASE}/scripts/vendor/maplibre-gl`;
const GEO = `${BASE}/blocks/dino-map/countries.geojson`;
const STYLE = 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json';
const CENTER = [10.393661554752802, 51.1065921857343];
const ICONS = ['dinosaurier', 'diplodocus', 'spinosaurus', 'stegosaurus', 'styracosaurus', 'triceratops']
  .map((name) => `${BASE}/icons/${name}.svg`);
const FILL = '#f2d6a8';
const FILL_HOVER = '#e1a035';

/** Reads the authored rows: country name, ISO3 code and the dinosaur links. */
function readCountries(block) {
  return [...block.children].map((row) => {
    const [nameCell, findsCell] = row.children;
    if (!nameCell) return null;
    const label = nameCell.textContent.trim();
    const match = label.match(/^(.*?)\s*\(([A-Za-z]{3})\)\s*$/);
    if (!match) return null;
    const links = [...(findsCell || nameCell).querySelectorAll('a[href]')]
      .map((a) => ({ href: a.getAttribute('href'), text: a.textContent.trim() }))
      .filter((l) => l.text);
    return { name: match[1], iso3: match[2].toUpperCase(), links };
  }).filter(Boolean);
}

/** Stable per-country icon (the source picks one of six dinosaurs at random). */
function iconFor(iso3) {
  const sum = [...iso3].reduce((s, c) => s + c.charCodeAt(0), 0);
  return ICONS[sum % ICONS.length];
}

function renderInfo(info, country) {
  if (!country) {
    info.textContent = ' ';
    return;
  }
  info.textContent = 'In ';
  const name = document.createElement('span');
  name.className = 'dino-map-country';
  name.textContent = country.name;
  info.append(name, ' gefunden:');
  const list = document.createElement('ol');
  list.className = 'dino-map-finds';
  country.links.forEach(({ href, text }) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    li.append(a);
    list.append(li);
  });
  info.append(list);
}

async function loadLibrary() {
  if (!window.maplibregl) {
    await Promise.all([
      loadCSS(`${LIB}/maplibre-gl.css`),
      loadScript(`${LIB}/maplibre-gl-csp.js`),
    ]);
  }
  // CSP build: the worker loads from its own same-origin file (no blob: workers)
  window.maplibregl.setWorkerUrl(`${LIB}/maplibre-gl-csp-worker.js`);
  return window.maplibregl;
}

async function initMap(container, countries, select) {
  const maplibregl = await loadLibrary();
  const byIso = new Map(countries.map((c) => [c.iso3, c]));

  const map = new maplibregl.Map({
    container,
    style: STYLE,
    center: CENTER,
    zoom: 1,
    minZoom: 1,
    cooperativeGestures: false,
  });
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left');

  const geo = await fetch(GEO).then((resp) => (resp.ok ? resp.json() : null)).catch(() => null);
  if (!geo) return;
  geo.features = geo.features.filter((f) => byIso.has(f.properties.iso3));

  const addLayers = () => {
    map.addSource('countries', { type: 'geojson', data: geo, promoteId: 'iso3' });
    const firstSymbol = map.getStyle().layers.find((l) => l.type === 'symbol')?.id;
    map.addLayer({
      id: 'countries-fill',
      type: 'fill',
      source: 'countries',
      paint: {
        'fill-color': ['case', ['boolean', ['feature-state', 'hover'], false], FILL_HOVER, FILL],
        'fill-opacity': 0.4,
      },
    }, firstSymbol);

    let hovered = null;
    const setHover = (id) => {
      if (hovered === id) return;
      if (hovered) map.setFeatureState({ source: 'countries', id: hovered }, { hover: false });
      hovered = id;
      if (hovered) map.setFeatureState({ source: 'countries', id: hovered }, { hover: true });
    };
    map.on('mousemove', 'countries-fill', (e) => {
      map.getCanvas().style.cursor = 'pointer';
      setHover(e.features[0]?.id || null);
    });
    map.on('mouseleave', 'countries-fill', () => {
      map.getCanvas().style.cursor = '';
      setHover(null);
    });
    map.on('click', 'countries-fill', (e) => {
      const iso3 = e.features[0]?.properties.iso3;
      if (iso3) select(byIso.get(iso3));
    });

    geo.features.forEach((f) => {
      const country = byIso.get(f.properties.iso3);
      const marker = document.createElement('button');
      marker.type = 'button';
      marker.className = 'dino-map-marker';
      marker.setAttribute('aria-label', `Dinos in ${country.name}`);
      const img = document.createElement('img');
      img.src = iconFor(country.iso3);
      img.alt = '';
      img.width = 32;
      img.height = 32;
      marker.append(img);
      marker.addEventListener('click', (e) => {
        e.stopPropagation();
        select(country);
      });
      new maplibregl.Marker({ element: marker })
        .setLngLat([f.properties.lon, f.properties.lat])
        .addTo(map);
      // MapLibre sets a generic "Map marker" label on the element: name the country instead
      marker.setAttribute('aria-label', `Dinos in ${country.name}`);
    });
  };

  if (map.isStyleLoaded()) addLayers();
  else map.once('load', addLayers);
}

export default function decorate(block) {
  const countries = readCountries(block);

  const info = document.createElement('div');
  info.className = 'dino-map-info';
  info.setAttribute('aria-live', 'polite');
  renderInfo(info, null);

  const container = document.createElement('div');
  container.className = 'dino-map-map';
  container.setAttribute('role', 'region');
  container.setAttribute('aria-label', 'Karte der Dinosaurier-Fundorte');

  block.replaceChildren(info, container);
  if (!countries.length) return;

  const select = (country) => renderInfo(info, country);
  const start = () => initMap(container, countries, select).catch((e) => {
    // eslint-disable-next-line no-console
    console.error('dino-map: map failed to load', e);
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        start();
      }
    }, { rootMargin: '200px' });
    observer.observe(container);
  } else {
    start();
  }
}
