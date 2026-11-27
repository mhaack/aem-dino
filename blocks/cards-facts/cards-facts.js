/**
 * Cards Facts: a wrapping grid of fact pills (icon, bold label, lighter value).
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

/**
 * Split "Label: value" on the FIRST colon into a bold label and a lighter value.
 * Works on the nodes in place (a range split), so inline markup such as links or
 * <strong> on either side is kept. Without a usable colon the whole text is the value.
 */
function splitLabel(text) {
  const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node && !node.data.includes(':')) node = walker.nextNode();

  const value = document.createElement('span');
  value.className = 'cards-facts-value';

  if (node) {
    const range = document.createRange();
    range.setStart(text, 0);
    range.setEnd(node, node.data.indexOf(':'));
    if (range.toString().trim()) {
      const label = document.createElement('span');
      label.className = 'cards-facts-label';
      label.append(range.extractContents());
      // the rest starts with the colon: drop it and the space after it
      node.data = node.data.replace(/^:\s*/, '');
      value.append(...text.childNodes);
      text.replaceChildren(label, value);
      return;
    }
  }

  value.append(...text.childNodes);
  text.replaceChildren(value);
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
    if (text.textContent.trim()) {
      splitLabel(text);
      li.append(text);
    }

    if (li.children.length) ul.append(li);
  });

  block.replaceChildren(ul);
}
