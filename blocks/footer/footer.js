import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

/** EW4: presentational clones must not carry the workspace's instrumentation. */
function stripInstrumentation(el) {
  [el, ...el.querySelectorAll('*')].forEach((n) => {
    [...n.attributes].forEach(({ name }) => {
      if (name.startsWith('data-')) n.removeAttribute(name);
    });
  });
  return el;
}

/**
 * Loads and decorates the footer — template-slotted from the prototype's `.site-footer`:
 * every authored paragraph of `/footer` moves, in order, into `.footer-inner`.
 * Layout hook: when the page renders `main [data-footer-slot]` hosts (the source shows the
 * footer inside its content grid), the footer moves into the first host and the others get
 * presentational clones; otherwise it stays in `body > footer`.
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const footerMeta = getMetadata('footer');
  // Workspace previews serve pages under /content/: load the workspace footer there too.
  const base = window.location.pathname.startsWith('/content/') ? '/content' : '';
  const footerPath = footerMeta ? new URL(footerMeta, window.location).pathname : `${base}/footer`;
  const fragment = await loadFragment(footerPath);

  const root = document.createElement('div');
  root.className = 'site-footer';
  const inner = document.createElement('div');
  inner.className = 'footer-inner';
  root.append(inner);
  if (fragment) {
    fragment.querySelectorAll('.default-content-wrapper').forEach((wrapper) => {
      inner.append(...wrapper.children);
    });
  }

  block.textContent = '';
  const slots = [...document.querySelectorAll('main [data-footer-slot]')];
  if (slots.length) {
    slots.slice(1).forEach((slot) => slot.append(stripInstrumentation(root.cloneNode(true))));
    slots[0].append(root);
  } else {
    block.append(root);
  }
}
