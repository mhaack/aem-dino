/**
 * Cards Archive: an alphabetical archive timeline.
 * Each authored row is one entry with one cell:
 *   <p><a href="/dinos/x/">Name</a></p><p>#Tag1 #Tag2</p>
 * The block groups entries by the first letter of the link text (falling back
 * to the cell text) and renders the letter heading and the "N Dino(s)" count.
 * Authored order is kept within a group; groups appear in order of first use.
 */

function countLabel(n) {
  return `${n} ${n === 1 ? 'Dino' : 'Dinos'}`;
}

function groupKey(text) {
  const first = (text || '').trim().charAt(0);
  if (!first) return '#';
  const base = first.normalize('NFD').replace(/\p{M}/gu, '').toLocaleUpperCase('de');
  return /\p{L}/u.test(base) ? base : '#';
}

/** Top-level content chunks of a cell: non-empty element children and loose text. */
function chunksOf(cell) {
  return [...cell.childNodes].filter((node) => {
    if (node.nodeType === Node.ELEMENT_NODE) {
      return node.textContent.trim() || node.querySelector('a[href]');
    }
    return node.nodeType === Node.TEXT_NODE && node.textContent.trim();
  });
}

function appendContent(target, chunk) {
  if (chunk.nodeType === Node.ELEMENT_NODE && chunk.tagName !== 'A') {
    target.append(...chunk.childNodes);
  } else if (chunk.nodeType === Node.ELEMENT_NODE) {
    target.append(chunk);
  } else {
    target.append(chunk.textContent.trim());
  }
}

function buildItem(row) {
  const cells = [...row.children];
  const cell = cells.find((c) => c.textContent.trim());
  if (!cell) return null;

  const chunks = chunksOf(cell);
  const link = cell.querySelector('a[href]');
  // The name chunk is the one holding the link, else the first non-empty chunk.
  const nameChunk = (link && chunks.find((c) => c === link
    || (c.nodeType === Node.ELEMENT_NODE && c.contains(link)))) || chunks[0];
  if (!nameChunk) return null;

  const name = document.createElement('div');
  name.className = 'cards-archive-name';
  if (link) name.append(link);
  else appendContent(name, nameChunk);

  const label = name.textContent.trim();
  if (!label) return null;

  const li = document.createElement('li');
  li.className = 'cards-archive-item';
  li.append(name);

  // Everything else in the cell (normally the tag paragraph) becomes the tag line.
  const extra = chunks.filter((c) => c !== nameChunk);
  if (extra.length) {
    const tags = document.createElement('div');
    tags.className = 'cards-archive-tags';
    extra.forEach((chunk, i) => {
      if (i > 0) tags.append(' ');
      appendContent(tags, chunk);
    });
    if (tags.textContent.trim()) li.append(tags);
  }

  return { key: groupKey(label), li };
}

export default function decorate(block) {
  const groups = new Map();

  [...block.children].forEach((row) => {
    const item = buildItem(row);
    if (!item) return;
    if (!groups.has(item.key)) groups.set(item.key, []);
    groups.get(item.key).push(item.li);
  });

  const wrapper = document.createElement('div');
  wrapper.className = 'cards-archive-groups';

  groups.forEach((items, key) => {
    const group = document.createElement('section');
    group.className = 'cards-archive-group';

    const header = document.createElement('div');
    header.className = 'cards-archive-header';
    const letter = document.createElement('h2');
    letter.className = 'cards-archive-letter';
    letter.textContent = key;
    const count = document.createElement('p');
    count.className = 'cards-archive-count';
    count.textContent = countLabel(items.length);
    header.append(letter, count);

    const ul = document.createElement('ul');
    ul.className = 'cards-archive-list';
    ul.append(...items);

    group.append(header, ul);
    wrapper.append(group);
  });

  block.replaceChildren(wrapper);
}
