import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';
import {
  SCHEME_MODES,
  getSchemeMode,
  setSchemeMode,
} from '../../scripts/scheme.js';

/* Material Symbols paths used by the source's chrome (presentational, not authored). */
const ICONS = {
  search: 'm19.6 21l-6.3-6.3q-.75.6-1.725.95T9.5 16q-2.725 0-4.612-1.888T3 9.5t1.888-4.612T9.5 3t4.613 1.888T16 9.5q0 1.1-.35 2.075T14.7 13.3l6.3 6.3zM9.5 14q1.875 0 3.188-1.312T14 9.5t-1.312-3.187T9.5 5T6.313 6.313T5 9.5t1.313 3.188T9.5 14',
  light: 'M11 3V2q0-.425.288-.712T12 1t.713.288T13 2v1q0 .425-.288.713T12 4t-.712-.288T11 3m0 19v-1q0-.425.288-.712T12 20t.713.288T13 21v1q0 .425-.288.713T12 23t-.712-.288T11 22m11-9h-1q-.425 0-.712-.288T20 12t.288-.712T21 11h1q.425 0 .713.288T23 12t-.288.713T22 13M3 13H2q-.425 0-.712-.288T1 12t.288-.712T2 11h1q.425 0 .713.288T4 12t-.288.713T3 13m16.75-7.325l-.35.35q-.275.275-.687.275T18 6q-.275-.275-.288-.687t.263-.713l.375-.375q.275-.3.7-.3t.725.3t.288.725t-.313.725M6.025 19.4l-.375.375q-.275.3-.7.3t-.725-.3t-.288-.725t.313-.725l.35-.35q.275-.275.688-.275T6 18q.275.275.288.688t-.263.712m12.3.35l-.35-.35q-.275-.275-.275-.687T18 18q.275-.275.688-.287t.712.262l.375.375q.3.275.3.7t-.3.725t-.725.288t-.725-.313M4.6 6.025l-.375-.375q-.3-.275-.3-.7t.3-.725t.725-.288t.725.313l.35.35q.275.275.275.688T6 6q-.275.275-.687.288T4.6 6.025M7.75 16.25Q6 14.5 6 12t1.75-4.25T12 6t4.25 1.75T18 12t-1.75 4.25T12 18t-4.25-1.75m7.088-1.412Q16 13.675 16 12t-1.162-2.838T12 8T9.162 9.163T8 12t1.163 2.838T12 16t2.838-1.162M12 12',
  dark: 'M12 21q-3.775 0-6.387-2.613T3 12q0-3.45 2.25-5.988T11 3.05q.325-.05.575.088t.4.362t.163.525t-.188.575q-.425.65-.638 1.375T11.1 7.5q0 2.25 1.575 3.825T16.5 12.9q.775 0 1.538-.225t1.362-.625q.275-.175.563-.162t.512.137q.25.125.388.375t.087.6q-.35 3.45-2.937 5.725T12 21m0-2q2.2 0 3.95-1.213t2.55-3.162q-.5.125-1 .2t-1 .075q-3.075 0-5.238-2.163T9.1 7.5q0-.5.075-1t.2-1q-1.95.8-3.163 2.55T5 12q0 2.9 2.05 4.95T12 19m-.25-6.75',
  auto: 'M12 17V7Q9.925 7 8.463 8.463T7 12t1.463 3.538T12 17m0 5q-2.075 0-3.9-.788t-3.175-2.137T2.788 15.9T2 12t.788-3.9t2.137-3.175T8.1 2.788T12 2t3.9.788t3.175 2.137T21.213 8.1T22 12t-.788 3.9t-2.137 3.175t-3.175 2.138T12 22m0-2q3.35 0 5.675-2.325T20 12t-2.325-5.675T12 4T6.325 6.325T4 12t2.325 5.675T12 20',
  menu: 'M4 18q-.425 0-.712-.288T3 17t.288-.712T4 16h16q.425 0 .713.288T21 17t-.288.713T20 18zm0-5q-.425 0-.712-.288T3 12t.288-.712T4 11h16q.425 0 .713.288T21 12t-.288.713T20 13zm0-5q-.425 0-.712-.288T3 7t.288-.712T4 6h16q.425 0 .713.288T21 7t-.288.713T20 8z',
  chevron: 'M12.6 12L8.7 8.1q-.275-.275-.275-.7t.275-.7t.7-.275t.7.275l4.6 4.6q.15.15.213.325t.062.375t-.062.375t-.213.325l-4.6 4.6q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7z',
  up: 'm12 10.8l-3.9 3.9q-.275.275-.7.275t-.7-.275t-.275-.7t.275-.7l4.6-4.6q.3-.3.7-.3t.7.3l4.6 4.6q.275.275.275.7t-.275.7t-.7.275t-.7-.275z',
};

const icon = (name, cls = '') => `<svg class="icon${cls ? ` ${cls}` : ''}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${ICONS[name]}"/></svg>`;

/* Prototype chrome DOM with EMPTY slots; authored nodes are moved in by role. */
const TEMPLATE = `
<div class="nav-wrapper" id="navbar-wrapper">
  <div class="navbar" id="navbar"><nav class="nav-bar">
    <a class="btn-plain nav-brand"><span class="brand-inner"><span class="logo" id="logo"></span></span></a>
    <div class="nav-links"></div>
    <div class="nav-tools">
      <div class="search-bar" id="search-bar">${icon('search')}<input></div>
      <button class="btn-plain icon-btn search-switch" id="search-switch" type="button"
        aria-label="Search Panel" aria-controls="search-panel" aria-expanded="false">${icon('search')}</button>
      <div class="float-panel float-panel-closed search-panel" id="search-panel">
        <div class="search-bar-inside" id="search-bar-inside">${icon('search')}<input></div>
        <div class="search-results"></div>
      </div>
      <div class="scheme">
        <button class="btn-plain icon-btn scheme-switch" id="scheme-switch" type="button"
          aria-label="Light/Dark Mode" aria-expanded="false">${SCHEME_MODES.map((m) => icon(m, `s-${m}`)).join('')}</button>
        <div class="float-panel-closed scheme-panel" id="light-dark-panel"><div class="float-panel scheme-card">
          ${SCHEME_MODES.map((m) => `<button class="btn-plain" type="button" data-scheme="${m}">${icon(m)}</button>`).join('')}
        </div></div>
      </div>
      <button class="btn-plain icon-btn menu-switch" id="nav-menu-switch" type="button"
        aria-label="Menu" aria-controls="nav-menu-panel" aria-expanded="false">${icon('menu')}</button>
    </div>
    <div class="float-panel float-panel-closed nav-menu-panel" id="nav-menu-panel"></div>
  </nav></div>
</div>
<div class="back-to-top-wrapper"><div class="back-to-top hidden" id="back-to-top-btn">
  <button type="button" aria-label="Back to Top">${icon('up')}</button>
</div></div>`;

/** EW4: presentational clones must not carry the workspace's instrumentation. */
function stripInstrumentation(el) {
  [el, ...el.querySelectorAll('*')].forEach((n) => {
    [...n.attributes].forEach(({ name }) => {
      if (name.startsWith('data-')) n.removeAttribute(name);
    });
  });
  return el;
}

/** The nav link of a list item — delivered as `li > p > a` on live (#98), `li > a` authored. */
function itemLink(li) {
  return li.querySelector(':scope > a, :scope > p > a');
}

/** Classify the fragment's sections by content, never by position. */
function classifySections(fragment) {
  const sections = [...fragment.querySelectorAll(':scope > .section')];
  const roles = {};
  sections.forEach((section) => {
    const list = section.querySelector('ul, ol');
    if (!roles.brand && section.querySelector('picture, img')) roles.brand = section;
    else if (list && list.querySelector('a') && !roles.links) roles.links = section;
    else if (list && !roles.tools) roles.tools = section;
  });
  return roles;
}

function slotBrand(nav, section) {
  const brand = nav.querySelector('.nav-brand');
  if (!section) return;
  const media = section.querySelector('picture') || section.querySelector('img');
  const link = section.querySelector('a');
  if (media) {
    const img = media.tagName === 'IMG' ? media : media.querySelector('img');
    if (img) img.loading = 'eager';
    nav.querySelector('.logo').append(media);
  }
  if (link) {
    brand.href = link.getAttribute('href');
    // EW6: the href is read, the authored link's children move into the brand slot
    brand.querySelector('.brand-inner').append(...link.childNodes);
    link.remove();
  }
}

function slotLinks(nav, section) {
  if (!section) return;
  const desktop = nav.querySelector('.nav-links');
  const panel = nav.querySelector('.nav-menu-panel');
  section.querySelectorAll('li').forEach((li) => {
    const a = itemLink(li);
    if (!a) return;
    const label = a.textContent;
    // mobile menu panel: presentational clone (EW4)
    const clone = stripInstrumentation(a.cloneNode(true));
    clone.removeAttribute('class');
    const cloneSpan = document.createElement('span');
    cloneSpan.append(...clone.childNodes);
    clone.append(cloneSpan);
    clone.insertAdjacentHTML('beforeend', icon('chevron'));
    panel.append(clone);
    // desktop row: the authored anchor itself, its children moved into the label span
    a.className = 'btn-plain';
    a.setAttribute('aria-label', label);
    const span = document.createElement('span');
    span.append(...a.childNodes);
    a.append(span);
    desktop.append(a);
  });
}

/**
 * Tools: list items in order = search placeholder, then the light / dark / auto labels.
 * @ew-exempt the placeholder is an attribute and the scheme labels live in <button> hosts
 * (EW7); both stay editable in the /nav document itself.
 */
function slotTools(nav, section) {
  const items = section ? [...section.querySelectorAll('li')] : [];
  const [searchItem, ...schemeItems] = items;
  const placeholder = searchItem ? searchItem.textContent.trim() : '';
  nav.querySelectorAll('.search-bar input, .search-bar-inside input').forEach((input) => {
    if (placeholder) {
      input.placeholder = placeholder;
      input.setAttribute('aria-label', placeholder);
    }
  });
  nav.querySelectorAll('.scheme-panel button').forEach((button, i) => {
    const item = schemeItems[i];
    if (item) button.append(...item.childNodes);
  });
}

function bindPanels(root) {
  const pairs = [
    ['.menu-switch', '.nav-menu-panel'],
    ['.search-switch', '.search-panel'],
  ].map(([b, p]) => [root.querySelector(b), root.querySelector(p)]).filter(([b, p]) => b && p);

  const close = ([btn, panel]) => {
    panel.classList.add('float-panel-closed');
    btn.setAttribute('aria-expanded', 'false');
  };
  pairs.forEach(([btn, panel]) => {
    btn.addEventListener('click', () => {
      const closed = panel.classList.toggle('float-panel-closed');
      // focus stays on the trigger (as on the source); the panel follows it in tab order
      btn.setAttribute('aria-expanded', String(!closed));
    });
  });
  document.addEventListener('click', (e) => pairs.forEach((pair) => {
    if (pair[0].contains(e.target) || pair[1].contains(e.target)) return;
    close(pair);
  }));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    pairs.forEach((pair) => {
      if (!pair[1].classList.contains('float-panel-closed')) {
        close(pair);
        pair[0].focus();
      }
    });
  });
}

function bindScheme(root) {
  const sw = root.querySelector('.scheme-switch');
  const panel = root.querySelector('.scheme-panel');
  const render = () => {
    const mode = getSchemeMode();
    sw.querySelectorAll('.icon').forEach((i) => {
      i.classList.toggle('opacity-0', !i.classList.contains(`s-${mode}`));
    });
    panel.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('current-theme-btn', b.dataset.scheme === mode);
    });
  };
  render();
  document.addEventListener('scheme-change', render);
  sw.addEventListener('click', () => {
    const next = SCHEME_MODES[(SCHEME_MODES.indexOf(getSchemeMode()) + 1) % SCHEME_MODES.length];
    setSchemeMode(next);
  });
  sw.addEventListener('mouseenter', () => {
    panel.classList.remove('float-panel-closed');
    sw.setAttribute('aria-expanded', 'true');
  });
  sw.parentElement.addEventListener('mouseleave', () => {
    panel.classList.add('float-panel-closed');
    sw.setAttribute('aria-expanded', 'false');
  });
  panel.querySelectorAll('button').forEach((b) => {
    b.addEventListener('click', () => setSchemeMode(b.dataset.scheme));
  });
}

/** Search UI only: the query backend is a separate unit, which listens for `site-search`. */
function bindSearch(root) {
  const results = root.querySelector('.search-results');
  root.querySelectorAll('.search-bar input, .search-bar-inside input').forEach((input) => {
    input.addEventListener('input', () => {
      root.dispatchEvent(new CustomEvent('site-search', {
        bubbles: true,
        detail: { query: input.value, input, results },
      }));
    });
  });
}

function bindBackToTop(root) {
  const top = root.querySelector('.back-to-top');
  top.querySelector('button').addEventListener('click', () => {
    window.scroll({ top: 0, behavior: 'smooth' });
  });
  const onScroll = () => {
    const y = Math.max(document.body.scrollTop, document.documentElement.scrollTop);
    top.classList.toggle('hidden', !(y > 600));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/**
 * Loads and decorates the header — template-slotted from the prototype's `.site-header`.
 * Authored `/nav`: brand section (logo image + home link), link list, tools list.
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const navMeta = getMetadata('nav');
  // Workspace previews serve pages under /content/: load the workspace nav there too.
  const base = window.location.pathname.startsWith('/content/') ? '/content' : '';
  const navPath = navMeta ? new URL(navMeta, window.location).pathname : `${base}/nav`;
  const fragment = await loadFragment(navPath);

  const root = document.createElement('div');
  root.className = 'site-header';
  root.id = 'top-row';
  root.innerHTML = TEMPLATE;
  const nav = root.querySelector('.nav-bar');

  if (fragment) {
    const roles = classifySections(fragment);
    slotBrand(nav, roles.brand);
    slotLinks(nav, roles.links);
    slotTools(nav, roles.tools);
  }

  block.textContent = '';
  block.append(root);

  bindPanels(root);
  bindScheme(root);
  bindSearch(root);
  bindBackToTop(root);
}
