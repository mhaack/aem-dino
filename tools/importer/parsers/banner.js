/* eslint-disable */
/* global WebImporter */

/**
 * Parser for banner (dino-fakten.de).
 * Source: #banner-wrapper (image) + #banner-credit (credit link, a sibling
 * outside the wrapper, looked up from the document).
 * Rows: [image] | [<p><a href>credit name</a></p>] (credit row optional).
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

export default function parse(element, { document, params }) {
  const cells = [];

  // Image row.
  const img = element.querySelector('#banner img, img');
  if (img) {
    const image = document.createElement('img');
    image.src = img.getAttribute('src') || img.src;
    image.alt = img.getAttribute('alt') || '';
    cells.push([image]);
  }

  // Credit row: #banner-credit lives outside #banner-wrapper.
  const root = element.ownerDocument || document;
  const credit = root.querySelector('#banner-credit') || document.querySelector('#banner-credit');
  if (credit) {
    const anchor = credit.matches('a[href]') ? credit : credit.querySelector('a[href]');
    const labelEl = credit.querySelector('div');
    const name = ((labelEl && labelEl.textContent) || credit.textContent || '').replace(/\s+/g, ' ').trim();
    const href = anchor ? anchor.getAttribute('href') : '';
    if (name || href) {
      const p = document.createElement('p');
      if (href) {
        const a = document.createElement('a');
        a.href = absUrl(href);
        a.textContent = name || a.href;
        p.append(a);
      } else {
        p.textContent = name;
      }
      cells.push([p]);
    }
    // Avoid the credit pill being imported again as default content.
    credit.remove();
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'banner', cells });
  element.replaceWith(block);
}
