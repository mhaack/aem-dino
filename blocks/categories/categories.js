/**
 * categories — sidebar widget: title + one row per category (name link, post count).
 * Reconstructive (repeat group): rows are classified by content, never by index.
 *
 * Authoring:
 *   - a row with the <h3> widget title
 *   - one row per category: <p><a href="…">Name</a> count</p>
 *     (each row becomes one card-as-link; the inner anchor is unwrapped, EW6)
 */

function wrap(node, className, tag = 'div') {
  const w = document.createElement(tag);
  w.className = className;
  w.append(node);
  return w;
}

export default function decorate(block) {
  const heading = block.querySelector('h1, h2, h3, h4, h5, h6');
  const rows = [...block.children].filter((row) => !heading || !row.contains(heading));

  const card = document.createElement('div');
  card.className = 'card widget';
  if (heading) card.append(wrap(heading, 'widget-title'));
  const body = document.createElement('div');
  body.className = 'widget-body categories-list';
  card.append(body);

  const leftovers = [];
  rows.forEach((row) => {
    const link = row.querySelector('a[href]');
    const kids = [...row.querySelectorAll(':scope > div > *')];
    if (!link) {
      leftovers.push(...kids);
      return;
    }
    const par = link.closest('p');
    const others = kids.filter((el) => el !== par && !el.contains(link));
    const item = document.createElement('a');
    item.href = link.href;
    // eslint-disable-next-line no-template-curly-in-string -- the source's literal label
    item.setAttribute('aria-label', 'View all posts in the ${c.name} category');
    const cat = document.createElement('div');
    cat.className = 'cat';
    item.append(cat);
    body.append(item);

    // EW6: the authored paragraph moves into the card link; the inner anchor is unwrapped.
    const nameNodes = [...link.childNodes];
    const label = par || link;
    cat.append(label);
    const name = document.createElement('span');
    name.className = 'cat-name';
    link.replaceWith(name);
    name.append(...nameNodes);

    // the post count: the text after the name in the same paragraph (moved, EW1)
    const count = document.createElement('span');
    count.className = 'count';
    [...label.childNodes].forEach((n) => {
      if (n !== name && n.textContent.trim()) count.append(n);
    });
    if (count.childNodes.length) label.append(count);
    else if (others.length) {
      count.append(...others);
      cat.append(count);
    }
  });
  leftovers.forEach((el) => body.append(el));
  block.replaceChildren(card);
}
