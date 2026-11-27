/* eslint-disable */
/* global WebImporter */

/**
 * Parser for dino-of-month (dino-fakten.de sidebar widget).
 * Source: #sidebar widget-layout:has(#dotm)
 * Rows: [h3 title] | [image] | [<p><a href>name</a></p>] | [<p>date</p>]
 * Each row is optional; missing parts are skipped.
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
  const body = element.querySelector('#dotm') || element;

  // Title.
  const heading = element.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading && clean(heading.textContent)) {
    const h3 = document.createElement('h3');
    h3.textContent = clean(heading.textContent);
    cells.push([h3]);
  }

  // Image.
  const img = body.querySelector('img');
  if (img) {
    const image = document.createElement('img');
    image.src = img.getAttribute('src') || img.src;
    image.alt = img.getAttribute('alt') || '';
    cells.push([image]);
  }

  // Name link: the anchor wraps the image and the name <p>.
  const link = body.querySelector('a[href]');
  const nameEl = body.querySelector('a p, p');
  const name = clean(nameEl ? nameEl.textContent : (link ? link.textContent : ''))
    || (img ? clean(img.getAttribute('alt')) : '');
  if (name) {
    const p = document.createElement('p');
    if (link) {
      const a = document.createElement('a');
      a.href = absUrl(link.getAttribute('href'));
      a.textContent = name;
      p.append(a);
    } else {
      p.textContent = name;
    }
    cells.push([p]);
  }

  // Date.
  const dateEl = body.querySelector('span, time');
  if (dateEl && clean(dateEl.textContent)) {
    const p = document.createElement('p');
    p.textContent = clean(dateEl.textContent);
    cells.push([p]);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'dino-of-month', cells });
  element.replaceWith(block);
}
