/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-facts (dino-fakten.de dino facts card).
 * Source: #post-meta
 * One row per <li>: [icon cell] | [text cell "Label: value"].
 *
 * Source icons are <img src="data:image/svg+xml;base64,..."> whose SVG carries
 * data-icon="material-symbols:<name>". The icon cell gets an EDS icon token
 * (:<name>:) instead of the data URI; no data URIs are emitted.
 */
const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

function decodeDataUri(src) {
  if (!src || !src.startsWith('data:')) return '';
  const comma = src.indexOf(',');
  if (comma < 0) return '';
  const meta = src.slice(0, comma);
  const data = src.slice(comma + 1);
  try {
    if (/;base64/i.test(meta)) {
      return typeof atob === 'function'
        ? atob(data)
        : Buffer.from(data, 'base64').toString('utf8');
    }
    return decodeURIComponent(data);
  } catch (e) {
    return '';
  }
}

function iconName(item) {
  let raw = '';
  const holder = item.querySelector('[data-icon]');
  if (holder) raw = holder.getAttribute('data-icon');
  if (!raw) {
    const img = item.querySelector('img');
    const svg = img ? decodeDataUri(img.getAttribute('src') || '') : '';
    const m = svg.match(/data-icon=["']([^"']+)["']/) || svg.match(/id=["']ai:([^"']+)["']/);
    if (m) raw = m[1];
  }
  if (!raw) return '';
  // material-symbols:calendar-month -> calendar-month
  const name = raw.split(':').pop();
  return name.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
}

function itemText(item) {
  const copy = item.cloneNode(true);
  copy.querySelectorAll('.fact-icon, img, svg, picture').forEach((n) => n.remove());
  return clean(copy.textContent);
}

export default function parse(element, { document, params }) {
  const cells = [];

  const items = [...element.querySelectorAll('li')];
  items.forEach((li) => {
    const text = itemText(li);
    if (!text) return;
    const name = iconName(li);
    // EDS icon token; the pipeline renders it from /icons/<name>.svg.
    const iconCell = name ? `:${name}:` : '';
    const p = document.createElement('p');
    p.textContent = text;
    cells.push([iconCell, p]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-facts', cells });
  element.replaceWith(block);
}
