/**
 * Cards Facts: a centered, wrapping row of fact chips.
 * Each authored row is one fact: [icon cell] | text cell ("Label: value").
 * The icon cell may hold a <picture>/<img>, an :icon: span, or be missing.
 */
import { decorateIcons } from '../../scripts/aem.js';

const MEDIA = 'picture, img, span.icon, svg';
const ICON_TOKEN = /^:([a-z0-9-]+):$/;

function isIconCell(cell) {
  if (!cell) return false;
  return !!cell.querySelector(MEDIA) && cell.textContent.trim() === '';
}

/**
 * A cell whose only text is an unconverted `:icon-name:` token (e.g. content served
 * without the icon pipeline step) becomes an icon span.
 */
function convertIconToken(cell) {
  const match = cell.textContent.trim().match(ICON_TOKEN);
  if (!match || cell.querySelector(MEDIA)) return;
  const span = document.createElement('span');
  span.className = `icon icon-${match[1]}`;
  cell.replaceChildren(span);
}

export default function decorate(block) {
  const ul = document.createElement('ul');

  block.querySelectorAll(':scope > div > div').forEach(convertIconToken);
  decorateIcons(block);

  [...block.children].forEach((row) => {
    const cells = [...row.children];
    if (!cells.length) return;

    const li = document.createElement('li');
    li.className = 'cards-facts-item';

    // Prefer a dedicated media-only cell as the icon; everything else is text.
    let iconNodes = [];
    const iconCell = cells.find((cell) => isIconCell(cell));
    const textCells = cells.filter((cell) => cell !== iconCell);
    if (iconCell) {
      iconNodes = [...iconCell.childNodes];
    } else if (textCells.length === 1) {
      // Single cell holding both icon and text: pull the leading media out.
      const lead = textCells[0].querySelector(MEDIA);
      if (lead) iconNodes = [lead.closest('picture') || lead];
    }

    if (iconNodes.length) {
      const icon = document.createElement('span');
      icon.className = 'cards-facts-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.append(...iconNodes);
      icon.querySelectorAll('img').forEach((img) => { img.alt = ''; });
      li.append(icon);
    }

    const text = document.createElement('span');
    text.className = 'cards-facts-text';
    textCells.forEach((cell) => {
      const ps = cell.querySelectorAll(':scope > p');
      if (ps.length) {
        ps.forEach((p, i) => {
          if (i > 0) text.append(' ');
          text.append(...p.childNodes);
        });
      } else {
        text.append(...cell.childNodes);
      }
    });
    if (text.textContent.trim()) li.append(text);

    if (li.children.length) ul.append(li);
  });

  block.replaceChildren(ul);
}
