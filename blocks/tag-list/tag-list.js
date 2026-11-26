/**
 * tag-list — sidebar widget: title + the tag cloud (one list of tag links).
 * Reconstructive: the authored list MOVES whole (a list is one editable unit).
 *
 * Authoring:
 *   - <h3> widget title
 *   - <ul> of <li><a href="…">Tag</a></li> (or one <p><a></a></p> per tag)
 */

export default function decorate(block) {
  const heading = block.querySelector('h1, h2, h3, h4, h5, h6');
  const nodes = [...block.querySelectorAll(':scope > div > div > *')]
    .filter((el) => el !== heading && !el.contains(heading));

  const card = document.createElement('div');
  card.className = 'card widget';
  if (heading) {
    const title = document.createElement('div');
    title.className = 'widget-title';
    title.append(heading);
    card.append(title);
  }
  const body = document.createElement('div');
  body.className = 'widget-body tags-list';
  body.append(...nodes);
  body.querySelectorAll('a[href]').forEach((a) => {
    a.setAttribute('aria-label', `View all posts with the ${a.textContent} tag`);
  });
  card.append(body);
  block.replaceChildren(card);
}
