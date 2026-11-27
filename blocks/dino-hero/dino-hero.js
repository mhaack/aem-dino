/**
 * Dino Hero: a dinosaur page's cover — the cover image as a framed media layer,
 * the title and the tag chips overlaid on it (tags pinned bottom-left, title above).
 *
 * Authoring (rows, but parts are found by type, not position, so split, merged
 * or missing rows still work):
 *   - row 1: the title (an h1; any heading is accepted)
 *   - row 2: a paragraph of tag links (a[href*="/tags/"])
 *   - row 3: the cover image (picture/img)
 *
 * Output:
 *   .dino-hero-media            (only when there is an image)
 *     picture
 *     .dino-hero-overlay
 *       h1.dino-hero-title
 *       ul.dino-hero-tags > li > a.dino-hero-tag
 *   .dino-hero-extra            (any other authored content, kept)
 */

function findTitle(block) {
  return block.querySelector('h1') || block.querySelector('h2, h3, h4, h5, h6');
}

function findTagLinks(block, title) {
  const tags = [...block.querySelectorAll('a[href*="/tags/"]')];
  if (tags.length) return tags;
  // fallback: links in a paragraph that is neither the title nor the image
  const p = [...block.querySelectorAll('p')]
    .find((el) => el.querySelector('a[href]') && !el.querySelector('picture, img')
      && !(title && title.contains(el)));
  return p ? [...p.querySelectorAll('a[href]')] : [];
}

function buildTags(links) {
  const ul = document.createElement('ul');
  ul.className = 'dino-hero-tags';
  links.forEach((link) => {
    const li = document.createElement('li');
    link.className = 'dino-hero-tag';
    li.append(link);
    ul.append(li);
  });
  return ul;
}

export default function decorate(block) {
  const title = findTitle(block);
  const links = findTagLinks(block, title);
  const img = block.querySelector('picture img, img');
  const picture = img ? (img.closest('picture') || img) : null;

  // whatever else the author put in (credits, notes) is kept below the cover
  const tagParents = new Set(links.map((a) => a.parentElement));
  const leftovers = [...block.querySelectorAll(':scope > div > div > *')].filter((el) => {
    if (title && (el === title || el.contains(title))) return false;
    if (picture && (el === picture || el.contains(picture))) return false;
    if (tagParents.has(el)) {
      // the tag paragraph: keep only if it holds more than the links and separators
      const rest = [...el.childNodes].filter((n) => !links.includes(n));
      return rest.some((n) => n.textContent.replace(/[\s/|,·•]+/g, ''));
    }
    return el.textContent.trim() !== '';
  });

  const overlay = document.createElement('div');
  overlay.className = 'dino-hero-overlay';
  if (title) {
    title.classList.add('dino-hero-title');
    overlay.append(title);
  }
  if (links.length) overlay.append(buildTags(links));

  const children = [];
  if (picture) {
    if (img) {
      img.loading = 'eager';
      if (!img.hasAttribute('alt')) img.alt = '';
    }
    const media = document.createElement('div');
    media.className = 'dino-hero-media';
    media.append(picture);
    if (overlay.children.length) media.append(overlay);
    children.push(media);
  } else {
    block.classList.add('no-image');
    if (overlay.children.length) children.push(overlay);
  }

  if (leftovers.length) {
    const extra = document.createElement('div');
    extra.className = 'dino-hero-extra';
    extra.append(...leftovers);
    children.push(extra);
  }

  block.replaceChildren(...children);
}
