/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-archive (dino-fakten.de /category/* and /tags/* archive list).
 * Source: #content-wrapper > div:nth-of-type(2)
 *   letter group: div.flex (letter + "N Dinos") + div.card-base > a[href] items
 *   item: a[href] > div > [dash-line div] [name div] [tags div]
 * Output: one row per dino, one cell:
 *   <p><a href="https://dino-fakten.de/dinos/x/">Name</a></p><p>#Tag1 #Tag2</p>
 * Letter headings and counts are not emitted (the block derives them).
 * Empty archive: element is left untouched, no block is created.
 */
const SITE = 'https://dino-fakten.de';

function absUrl(href) {
  if (!href) return '';
  try {
    const u = new URL(href, `${SITE}/`);
    if (/^(localhost|127\.0\.0\.1)$/.test(u.hostname)) {
      return `${SITE}${u.pathname}${u.search}${u.hash}`;
    }
    return u.href;
  } catch (e) {
    return href;
  }
}

const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

export default function parse(element, { document, params }) {
  let items = [...element.querySelectorAll('.card-base a[href]')];
  if (!items.length) items = [...element.querySelectorAll('a[href*="/dinos/"]')];
  if (!items.length) return;

  const cells = [];
  items.forEach((link) => {
    // Leaf text divs in document order: name first, tags last.
    const texts = [...link.querySelectorAll('div')]
      .filter((d) => !d.querySelector('div'))
      .map((d) => clean(d.textContent))
      .filter(Boolean);
    const name = texts[0] || clean(link.textContent);
    if (!name) return;
    const tags = texts.length > 1 ? texts[texts.length - 1] : '';

    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = absUrl(link.getAttribute('href'));
    a.textContent = name;
    p.append(a);
    const content = [p];
    if (tags) {
      const tp = document.createElement('p');
      tp.textContent = tags;
      content.push(tp);
    }
    cells.push([content]);
  });

  if (!cells.length) return;
  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-archive', cells });
  element.replaceWith(block);
}
