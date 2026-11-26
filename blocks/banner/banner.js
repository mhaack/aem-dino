/**
 * banner — the home banner image (fades in once decorated) plus the image-credit pill.
 * Template shell: the block CSS also lays out the page grid (sidebar + main column) of
 * every page that carries a banner, and decorate() adds the `[data-footer-slot]` host the
 * footer block moves the site footer into (the source renders the footer inside its grid).
 *
 * Authoring (one or two rows, any cell order):
 *   - <picture>/<img> — the banner image
 *   - <p><a href="…">credit name</a></p> — the image credit link (optional)
 */

const CREDIT_ICON = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 22q-2.075 0-3.9-.788t-3.175-2.137T2.788 15.9T2 12t.788-3.9t2.137-3.175T8.1 2.788T12 2t3.9.788t3.175 2.137T21.213 8.1T22 12t-.788 3.9t-2.137 3.175t-3.175 2.138T12 22m0-2q3.35 0 5.675-2.325T20 12t-2.325-5.675T12 4T6.325 6.325T4 12t2.325 5.675T12 20m-2-4h4q.425 0 .713-.288T15 15v-1q0-.425-.288-.712T14 13t-.712.288T13 14h-2v-4h2q0 .425.288.713T14 11t.713-.288T15 10V9q0-.425-.288-.712T14 8h-4q-.425 0-.712.288T9 9v6q0 .425.288.713T10 16"/></svg>';
const OUT_ICON = '<svg class="icon out" viewBox="0 0 512 512" aria-hidden="true"><path fill="currentColor" d="M320 0c-17.7 0-32 14.3-32 32s14.3 32 32 32h82.7L201.4 265.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L448 109.3V192c0 17.7 14.3 32 32 32s32-14.3 32-32V32c0-17.7-14.3-32-32-32zM80 32C35.8 32 0 67.8 0 112v320c0 44.2 35.8 80 80 80h320c44.2 0 80-35.8 80-80V320c0-17.7-14.3-32-32-32s-32 14.3-32 32v112c0 8.8-7.2 16-16 16H80c-8.8 0-16-7.2-16-16V112c0-8.8 7.2-16 16-16h112c17.7 0 32-14.3 32-32s-14.3-32-32-32z"/></svg>';

function ensureFooterSlot(block) {
  const main = block.closest('main');
  if (!main || main.querySelector(':scope > .page-footer')) return;
  const slot = document.createElement('div');
  slot.className = 'page-footer';
  slot.dataset.footerSlot = '';
  main.append(slot);
}

export default function decorate(block) {
  const media = block.querySelector('picture, img');
  const link = block.querySelector('a[href]');

  const inner = document.createElement('div');
  inner.className = 'banner-inner entering';
  if (media) inner.append(media);

  const parts = [inner];
  if (link) {
    // EW6 card-as-link: read the href, move the authored paragraph, unwrap the inner anchor.
    const credit = document.createElement('a');
    credit.className = 'banner-credit';
    credit.href = link.href;
    credit.setAttribute('aria-label', 'Visit image source');
    const label = document.createElement('div');
    label.className = 'credit-label';
    label.append(link.closest('p') || link);
    link.replaceWith(...link.childNodes);
    credit.insertAdjacentHTML('afterbegin', CREDIT_ICON);
    credit.append(label);
    credit.insertAdjacentHTML('beforeend', OUT_ICON);
    parts.push(credit);
  }
  block.replaceChildren(...parts);

  ensureFooterSlot(block);

  // Motion parity: the source fades + unscales the banner in once the page is ready.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => inner.classList.remove('entering'));
  });
}
