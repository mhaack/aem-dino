/**
 * Dino Hero: a dinosaur page's intro as a hero overlay.
 * The hero image fills the block; the title and the tag links sit on top of it,
 * bottom-left, over a gradient scrim.
 *
 * Authoring (cells/rows may be split or merged; content is found by type, not position):
 *   - an <h1> (any heading is accepted) with the dinosaur's name
 *   - a paragraph of tag links, e.g. "Herbivore 🌿 / Kreide 🦴"
 *   - a <picture> hero image
 */
import { createOptimizedPicture } from '../../scripts/aem.js';

const BREAKPOINTS = [
  { media: '(min-width: 900px)', width: '1600' },
  { width: '900' },
];

/** The first paragraph that carries links and no image is the tag list. */
function findTags(block) {
  return [...block.querySelectorAll('p')]
    .find((p) => p.querySelector('a[href]') && !p.querySelector('picture, img'));
}

/** Keep only the links in the tag paragraph; the " / " separators become pill gaps. */
function decorateTags(tags) {
  tags.classList.add('dino-hero-tags');
  [...tags.childNodes].forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE && !node.textContent.replace(/[\s/|,·•]+/g, '')) {
      node.remove();
    }
  });
  tags.querySelectorAll('a').forEach((a) => a.classList.add('dino-hero-tag'));
}

export default function decorate(block) {
  const heading = block.querySelector('h1') || block.querySelector('h2, h3, h4, h5, h6');
  const tags = findTags(block);
  const img = block.querySelector('picture img, img');

  const overlay = document.createElement('div');
  overlay.className = 'dino-hero-overlay';
  if (heading) {
    heading.classList.add('dino-hero-title');
    overlay.append(heading);
  }
  if (tags) {
    decorateTags(tags);
    overlay.append(tags);
  }

  const children = [];
  if (img) {
    const media = document.createElement('div');
    media.className = 'dino-hero-image';
    media.append(createOptimizedPicture(img.src, img.alt || '', true, BREAKPOINTS));
    children.push(media);
  } else {
    block.classList.add('no-image');
  }

  // Anything else the author added (e.g. an image credit) stays, below the overlay.
  const leftovers = [...block.querySelectorAll(':scope > div > div > *')]
    .filter((el) => !el.querySelector('picture, img') && !el.matches('picture, img')
      && el.textContent.trim());

  if (overlay.children.length) children.push(overlay);
  block.replaceChildren(...children);
  if (leftovers.length) {
    const extra = document.createElement('div');
    extra.className = 'dino-hero-extra';
    extra.append(...leftovers);
    block.append(extra);
  }
}
