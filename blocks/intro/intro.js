/**
 * intro — the home intro card: page title, accent rule, lede.
 * Template-slotted: the authored heading and paragraphs MOVE into the prototype's slots.
 *
 * Authoring (one cell, or one row per element):
 *   - <h1> page title
 *   - <p> lede (one or more)
 */

export default function decorate(block) {
  const heading = block.querySelector('h1, h2, h3, h4, h5, h6');
  const rest = [...block.querySelectorAll(':scope > div > div > *')]
    .filter((el) => el !== heading && !el.contains(heading));

  const card = document.createElement('div');
  card.className = 'card intro-card';
  const inner = document.createElement('div');
  inner.className = 'intro-inner';
  card.append(inner);

  if (heading) {
    const title = document.createElement('div');
    title.className = 'intro-title';
    title.append(heading);
    inner.append(title);
  }
  const accent = document.createElement('div');
  accent.className = 'accent';
  inner.append(accent);
  if (rest.length) {
    const lede = document.createElement('div');
    lede.className = 'intro-lede';
    lede.append(...rest);
    inner.append(lede);
  }
  block.replaceChildren(card);
}
