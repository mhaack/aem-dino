/* eslint-disable */
/* global WebImporter */

/**
 * Parser for categories (dino-fakten.de sidebar widget).
 * Source: #sidebar widget-layout:has(#categories)
 * Rows: [h3 title], then one row per category: [<p><a href>Name</a> count</p>]
 *
 * The source nests <button> inside <a>; parsers may flatten that, so items are
 * keyed on the inner name/count wrapper (div.justify-between) and paired with
 * the anchors by document order rather than by ancestor lookup.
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

function slugify(s) {
  return clean(s).toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export default function parse(element, { document, params }) {
  const cells = [];
  const body = element.querySelector('#categories') || element;

  const heading = element.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading && clean(heading.textContent)) {
    const h3 = document.createElement('h3');
    h3.textContent = clean(heading.textContent);
    cells.push([h3]);
  }

  const links = [...body.querySelectorAll('a[href]')];
  let items = [...body.querySelectorAll('div.justify-between')];
  if (!items.length) items = links;

  items.forEach((item, i) => {
    const parts = [...item.querySelectorAll(':scope > div')];
    let name;
    let count = '';
    if (parts.length >= 2) {
      name = clean(parts[0].textContent);
      count = clean(parts[parts.length - 1].textContent);
    } else {
      const text = clean(item.textContent);
      const m = text.match(/^(.*?)\s+(\d+)$/);
      name = m ? m[1] : text;
      count = m ? m[2] : '';
    }
    if (!name) return;

    let anchor = item.closest('a[href]') || links[i];
    let href = anchor ? anchor.getAttribute('href') : `/category/${slugify(name)}/`;

    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = absUrl(href);
    a.textContent = name;
    p.append(a);
    if (count) p.append(` ${count}`);
    cells.push([p]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'categories', cells });
  element.replaceWith(block);
}
