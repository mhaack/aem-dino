/* eslint-disable */
/* global WebImporter */

/**
 * Parser for dino-map (dino-fakten.de /map/ interactive "Fundorte" map).
 * Source: astro-island[opts*="DinoMap"] — a client-side Svelte/MapLibre app whose data
 * (countries + dinosaur finds) is loaded at runtime from /map.json/, so it is not in the DOM.
 * The finds come from a snapshot of that file (tools/importer/data/dino-map-finds.json,
 * built from https://dino-fakten.de/map.json/).
 *
 * Output: one row per country: | <Name> (<ISO3>) | <a href=…/dinos/<slug>/>Name</a>, … |
 */
import FINDS from '../data/dino-map-finds.json';

const ORIGIN = 'https://dino-fakten.de';

export default function parse(element, { document }) {
  const cells = FINDS.map((country) => {
    const links = document.createElement('p');
    country.finds.forEach((dino, i) => {
      if (i) links.append(', ');
      const a = document.createElement('a');
      a.href = `${ORIGIN}/dinos/${dino.slug}/`;
      a.textContent = dino.name;
      links.append(a);
    });
    return [`${country.name} (${country.iso3})`, links];
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'dino-map', cells });
  element.replaceWith(block);
}
