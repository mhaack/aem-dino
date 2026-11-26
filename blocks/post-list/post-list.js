/**
 * post-list — the "latest posts" listing: a section-title card, then one post card per entry
 * (title link, tag line, excerpt, cover image linking to the post).
 * Reconstructive (repeat group): segmented on the card heading (the most frequent heading tag),
 * one-row-per-card or flattened single cell alike; every authored element is consumed.
 *
 * Authoring:
 *   - first row: <h2> listing title
 *   - one row per post: <picture>/<img> cover | <h3><a href="/post">Title</a></h3>,
 *     <p> tag links separated by " / ", <p> excerpt
 */

const CHEVRON = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.6 12L8.7 8.1q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.6 4.6q.15.15.213.325t.062.375t-.062.375t-.213.325l-4.6 4.6q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7z"/></svg>';
const HASH = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m9 16l-.825 3.275q-.075.325-.325.525t-.6.2q-.475 0-.775-.375T6.3 18.8L7 16H4.275q-.5 0-.8-.387T3.3 14.75q.075-.35.35-.55t.625-.2H7.5l1-4H5.775q-.5 0-.8-.387T4.8 8.75q.075-.35.35-.55t.625-.2H9l.825-3.275Q9.9 4.4 10.15 4.2t.6-.2q.475 0 .775.375t.175.825L11 8h4l.825-3.275q.075-.325.325-.525t.6-.2q.475 0 .775.375t.175.825L17 8h2.725q.5 0 .8.387t.175.863q-.075.35-.35.55t-.625.2H16.5l-1 4h2.725q.5 0 .8.388t.175.862q-.075.35-.35.55t-.625.2H15l-.825 3.275q-.075.325-.325.525t-.6.2q-.475 0-.775-.375T12.3 18.8L13 16zm.5-2h4l1-4h-4z"/></svg>';

// The source draws the title chevrons from one shared symbol (<use href="#ai:…">)
const SYMBOL_ID = 'ai:material-symbols:chevron-right-rounded';
const USE_CHEVRON = `viewBox="0 0 24 24" aria-hidden="true"><use href="#${SYMBOL_ID}"/></svg>`;
const TAG_ID = 'ai:material-symbols:tag-rounded';
const pathOf = (svg) => svg.slice(svg.indexOf('<path'), svg.indexOf('</svg>'));
const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="${SYMBOL_ID}" viewBox="0 0 24 24">${pathOf(CHEVRON)}</symbol><symbol id="${TAG_ID}" viewBox="0 0 24 24">${pathOf(HASH)}</symbol></svg>`;
const USE_TAG = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#${TAG_ID}"/></svg>`;

const HEADING = /^H[1-6]$/;
const isMedia = (el) => el.matches('picture, img') || !!el.querySelector('picture, img');

function wrap(nodes, className, tag = 'div') {
  const w = document.createElement(tag);
  w.className = className;
  w.append(...[].concat(nodes));
  return w;
}

/** Every authored element of a row (or cell list), media-led <p> wrappers expanded. */
function elementsOf(container) {
  const out = [];
  container.querySelectorAll(':scope > div').forEach((cell) => {
    [...cell.children].forEach((el) => {
      if (el.tagName === 'P' && el.querySelector('picture, img') && el.children.length > 1) {
        out.push(...el.children);
      } else out.push(el);
    });
  });
  return out;
}

/** Card heading tag = the most frequent heading tag across the block. */
function cardHeadingTag(block) {
  const counts = {};
  block.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((h) => {
    counts[h.tagName] = (counts[h.tagName] || 0) + 1;
  });
  return Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || 'H3';
}

/** Wrap the text runs between tag links in .sep spans (moves the text nodes, EW1). */
function markSeparators(p) {
  [...p.childNodes].forEach((n) => {
    if (n.nodeType === 3 && n.textContent.trim()) {
      const sep = document.createElement('span');
      sep.className = 'sep';
      n.replaceWith(sep);
      sep.append(n);
    }
  });
}

function buildCard(els) {
  const heading = els.find((el) => HEADING.test(el.tagName));
  const media = els.find(isMedia);
  const link = heading ? heading.querySelector('a[href]') : null;
  const tagLine = els.find((el) => el !== heading && el !== media && el.querySelector('a[href]'));
  const rest = els.filter((el) => ![heading, media, tagLine].includes(el));

  const card = document.createElement('article');
  card.className = 'card post-card';
  const text = document.createElement('div');
  text.className = 'post-text';
  card.append(text);

  if (heading) {
    // decorative chevrons inside the title link, as in the source (presentation only)
    if (link && !link.querySelector('.icon')) {
      link.insertAdjacentHTML('beforeend', `<svg class="icon title-chevron" ${USE_CHEVRON}`);
      link.insertAdjacentHTML('beforeend', `<svg class="icon hover-chevron" ${USE_CHEVRON}`);
    }
    text.append(wrap(heading, 'post-title'));
  }
  if (tagLine) {
    markSeparators(tagLine);
    tagLine.querySelectorAll('a[href]').forEach((a) => {
      a.setAttribute('aria-label', `View all posts with the ${a.textContent} tag`);
    });
    const tags = document.createElement('div');
    tags.className = 'tags';
    tags.innerHTML = `<span class="meta-icon">${USE_TAG}</span>`;
    tags.append(wrap(tagLine, 'tag-row'));
    text.append(wrap(tags, 'post-meta'));
  }
  if (rest.length) text.append(wrap(rest, 'post-excerpt'));

  if (media) {
    const cover = document.createElement(link ? 'a' : 'div');
    cover.className = 'post-cover';
    if (link) {
      cover.href = link.href;
      cover.setAttribute('aria-label', link.textContent);
    }
    cover.innerHTML = `<span class="shade"></span><span class="go"><svg class="icon" ${USE_CHEVRON}</span>`;
    const frame = wrap(media.matches('picture, img') ? media : media.querySelector('picture, img'), 'frame', 'span');
    cover.append(frame);
    card.append(cover);
  }
  return card;
}

export default function decorate(block) {
  const tag = cardHeadingTag(block);
  const rows = [...block.children];
  const head = [];
  const groups = [];

  const cardRows = rows.filter((row) => row.querySelector(tag));
  if (cardRows.length >= 2) {
    // one row per card; rows before the first card row form the head
    rows.forEach((row) => {
      const els = elementsOf(row);
      if (row.querySelector(tag)) groups.push(els);
      else if (groups.length) groups[groups.length - 1].push(...els);
      else head.push(...els);
    });
  } else {
    // flattened: segment the sibling list on the card heading; a media element just
    // before a heading opens that heading's card
    const els = rows.flatMap((row) => elementsOf(row));
    let pendingMedia = null;
    els.forEach((el) => {
      if (el.tagName === tag) {
        groups.push(pendingMedia ? [pendingMedia, el] : [el]);
        pendingMedia = null;
      } else if (isMedia(el) && !HEADING.test(el.tagName)) {
        const open = groups[groups.length - 1];
        if (open && !open.some(isMedia)) open.push(el);
        else pendingMedia = el;
      } else if (groups.length) groups[groups.length - 1].push(el);
      else head.push(el);
    });
    if (pendingMedia) head.push(pendingMedia);
  }

  const parts = [];
  if (head.length) parts.push(wrap(head, 'card section-title'));
  const list = document.createElement('div');
  list.className = 'post-items';
  groups.forEach((els) => list.append(buildCard(els)));
  parts.push(list);
  if (!document.getElementById(SYMBOL_ID)) {
    const holder = document.createElement('div');
    holder.innerHTML = SPRITE;
    parts.unshift(holder.firstElementChild);
  }
  block.replaceChildren(...parts);
}
