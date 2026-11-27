/* eslint-disable */
/* global WebImporter */

/**
 * Parser for tag-list (dino-fakten.de sidebar widget).
 * Source: #sidebar widget-layout:has(#tags)
 * Rows: [h3 title] | [<ul><li><a href>Tag</a></li>...</ul>]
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
  const cells = [];
  const body = element.querySelector('#tags') || element;

  const heading = element.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading && clean(heading.textContent)) {
    const h3 = document.createElement('h3');
    h3.textContent = clean(heading.textContent);
    cells.push([h3]);
  }

  const links = [...body.querySelectorAll('a[href]')]
    .filter((a) => !(heading && heading.contains(a)) && clean(a.textContent));
  if (links.length) {
    const ul = document.createElement('ul');
    links.forEach((link) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = absUrl(link.getAttribute('href'));
      a.textContent = clean(link.textContent);
      li.append(a);
      ul.append(li);
    });
    cells.push([ul]);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'tag-list', cells });
  element.replaceWith(block);
}
