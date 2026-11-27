/* eslint-disable */
/* global WebImporter */

/**
 * Parser for post-list (dino-fakten.de /dinos/ letter groups).
 * Source: #content-wrapper > div.flex-col:has(h3) — one wrapper per letter group,
 * one div.card-base per dino card.
 * No title row (letter heading + count are default content handled by a transformer).
 * One row per card: [cover img] | [<h3><a>Name</a></h3>, <p>tag links " / "</p>, <p>excerpt</p>]
 * Missing cover, tags or excerpt are omitted; data: URI images and hidden dividers are dropped.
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
const isData = (src) => /^data:/i.test(src || '');

function cardsOf(element) {
  let cards = [...element.querySelectorAll('.card-base')];
  if (!cards.length) {
    // Fallback: closest ancestors of each h3 that are direct children of the wrapper.
    cards = [...element.querySelectorAll(':scope > div')].filter((d) => d.querySelector('h3'));
  }
  if (!cards.length && element.querySelector('h3')) cards = [element];
  return cards;
}

export default function parse(element, { document, params }) {
  const cells = [];

  cardsOf(element).forEach((card) => {
    // Cover image: first non-data: img, preferably with alt.
    const imgs = [...card.querySelectorAll('img')].filter((i) => !isData(i.getAttribute('src')));
    const srcImg = imgs.find((i) => i.hasAttribute('alt')) || imgs[0];
    const coverCell = [];
    if (srcImg) {
      const img = document.createElement('img');
      img.src = absUrl(srcImg.getAttribute('src'));
      img.alt = clean(srcImg.getAttribute('alt'));
      coverCell.push(img);
    }

    const textCell = [];
    const heading = card.querySelector('h1, h2, h3, h4, h5, h6');
    const titleLink = (heading && heading.querySelector('a[href]'))
      || card.querySelector('a[href^="/dinos/"], a[href*="/dinos/"]');
    const name = clean(heading ? heading.textContent : '') || (srcImg ? clean(srcImg.getAttribute('alt')) : '');
    if (name) {
      const h3 = document.createElement('h3');
      if (titleLink) {
        const a = document.createElement('a');
        a.href = absUrl(titleLink.getAttribute('href'));
        a.textContent = name;
        h3.append(a);
      } else {
        h3.textContent = name;
      }
      textCell.push(h3);
    }

    // Tag line.
    const tagLinks = [...card.querySelectorAll('a[href*="/tags/"]')]
      .filter((a) => clean(a.textContent));
    if (tagLinks.length) {
      const p = document.createElement('p');
      tagLinks.forEach((t, i) => {
        if (i) p.append(document.createTextNode(' / '));
        const a = document.createElement('a');
        a.href = absUrl(t.getAttribute('href'));
        a.textContent = clean(t.textContent);
        p.append(a);
      });
      textCell.push(p);
    }

    // Excerpt.
    const excerpt = card.querySelector('.line-clamp-3, [class*="line-clamp"]');
    if (excerpt && clean(excerpt.textContent)) {
      const p = document.createElement('p');
      p.textContent = clean(excerpt.textContent);
      textCell.push(p);
    }

    if (coverCell.length || textCell.length) cells.push([coverCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'post-list', cells });
  element.replaceWith(block);
}
