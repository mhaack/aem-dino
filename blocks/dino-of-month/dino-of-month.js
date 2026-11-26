/**
 * dino-of-month — sidebar widget: title, featured dino image + name (one link), date line.
 * Template-slotted; the authored nodes MOVE into the prototype's slots.
 *
 * Authoring (one cell, or one row per element):
 *   - <h3> widget title
 *   - <picture>/<img> the dino image
 *   - <p><a href="…">Dino name</a></p> — the featured page (the card links there, EW6)
 *   - <p> date line
 */

function collect(block) {
  const out = [];
  block.querySelectorAll(':scope > div > div').forEach((cell) => {
    [...cell.children].forEach((el) => {
      // the runtime may wrap a media-led cell in one <p>: expand it back
      if (el.tagName === 'P' && el.querySelector('picture, img') && el.children.length > 1) {
        out.push(...el.children);
      } else out.push(el);
    });
  });
  return out;
}

export default function decorate(block) {
  const nodes = collect(block);
  const heading = nodes.find((el) => /^H[1-6]$/.test(el.tagName));
  const media = nodes.find((el) => el.matches('picture, img') || el.querySelector('picture, img'));
  const linkP = nodes.find((el) => el !== media && el.querySelector('a[href]'));
  const used = [heading, media, linkP];
  const rest = nodes.filter((el) => !used.includes(el));

  const card = document.createElement('div');
  card.className = 'card widget';
  if (heading) {
    const title = document.createElement('div');
    title.className = 'widget-title';
    title.append(heading);
    card.append(title);
  }
  const body = document.createElement('div');
  body.className = 'widget-body dotm';
  card.append(body);

  const link = linkP ? linkP.querySelector('a[href]') : null;
  const feature = document.createElement(link ? 'a' : 'div');
  feature.className = 'dotm-link';
  if (link) feature.href = link.href;
  if (media) {
    const thumb = document.createElement('div');
    thumb.className = 'thumb';
    thumb.append(media.matches('picture, img') ? media : media.querySelector('picture, img'));
    feature.append(thumb);
  }
  if (linkP) {
    const name = document.createElement('div');
    name.className = 'dotm-name';
    name.append(linkP);
    link.replaceWith(...link.childNodes);
    feature.append(name);
  }
  body.append(feature);
  if (rest.length) {
    const date = document.createElement('div');
    date.className = 'date';
    date.append(...rest);
    body.append(date);
  }
  block.replaceChildren(card);
}
