/* eslint-disable */
/* global WebImporter */

/**
 * Parser for intro (dino-fakten.de sidebar profile card).
 * Source: #sidebar > div:first-child > div.card-base
 * One cell: heading (h1-h3, kept at its source level) + lede paragraph(s).
 * The source lede is a <div>; it is emitted as <p>.
 */
export default function parse(element, { document, params }) {
  const content = [];

  const heading = element.querySelector('h1, h2, h3, h4');
  if (heading) {
    const level = /^H[1-3]$/.test(heading.tagName) ? heading.tagName.toLowerCase() : 'h2';
    const h = document.createElement(level);
    h.textContent = heading.textContent.replace(/\s+/g, ' ').trim();
    if (h.textContent) content.push(h);
  }

  // Lede: <p> elements, or leaf <div>s carrying text (the accent bar div is empty).
  const ledeCandidates = [...element.querySelectorAll('p, div')].filter((el) => {
    if (heading && (el === heading || el.contains(heading) || heading.contains(el))) return false;
    if (el.tagName === 'DIV' && el.querySelector('div, p, h1, h2, h3, h4, h5, h6, ul, ol')) return false;
    if (el.tagName === 'DIV' && el.closest('p')) return false;
    return el.textContent.trim() !== '';
  });
  ledeCandidates.forEach((el) => {
    const p = document.createElement('p');
    // Keep inline markup (links, emphasis) while normalizing the block wrapper.
    p.innerHTML = el.innerHTML.trim();
    content.push(p);
  });

  const cells = [];
  if (content.length) cells.push([content]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'intro', cells });
  element.replaceWith(block);
}
