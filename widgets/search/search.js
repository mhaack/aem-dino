/*
 * Header search backend — replaces the source's Pagefind typeahead.
 * Listens for the header's `site-search` event ({ query, input, results }), reads
 * `/query-index.json` once (on the first query) and renders the source's result rows
 * (linked bold title + chevron, excerpt with the matched terms marked) into `results`.
 * Corpus: the pages indexed on this host (owner decision: migrated pages only).
 */
import { loadCSS } from '../../scripts/aem.js';

const CHEVRON = '<svg class="icon" viewBox="0 0 320 512" width="0.63em" height="1em" aria-hidden="true">'
  + '<path fill="currentColor" d="M310.6 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 '
  + '12.5-45.3 0s-12.5-32.8 0-45.3L242.7 256L73.4 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 '
  + '192z"/></svg>';

let indexPromise;

function loadIndex() {
  if (!indexPromise) {
    loadCSS(`${window.hlx.codeBasePath}/widgets/search/search.css`);
    indexPromise = fetch(`${window.hlx.codeBasePath}/query-index.json`)
      .then((resp) => (resp.ok ? resp.json() : { data: [] }))
      .then((json) => (json.data || []).filter((row) => !/noindex/i.test(row.robots || '')))
      .catch(() => []);
  }
  return indexPromise;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Text node content with every query term wrapped in <mark> (as Pagefind's excerpts). */
function highlight(text, terms) {
  const frag = document.createDocumentFragment();
  if (!terms.length) {
    frag.append(text);
    return frag;
  }
  const re = new RegExp(`(${terms.map(escapeRe).join('|')})`, 'gi');
  text.split(re).forEach((part, i) => {
    if (!part) return;
    if (i % 2) {
      const mark = document.createElement('mark');
      mark.textContent = part;
      frag.append(mark);
    } else frag.append(part);
  });
  return frag;
}

function renderRow(row, terms) {
  const a = document.createElement('a');
  a.className = 'search-result';
  a.href = row.path;
  const title = document.createElement('div');
  title.className = 'search-result-title';
  title.textContent = row.title || row.path;
  title.insertAdjacentHTML('beforeend', CHEVRON);
  const excerpt = document.createElement('div');
  excerpt.className = 'search-result-excerpt';
  excerpt.append(highlight(row.description || '', terms));
  a.append(title, excerpt);
  return a;
}

let latest = 0;

async function onSearch(e) {
  const { query = '', input, results } = e.detail || {};
  if (!results) return;
  const panel = results.closest('.search-panel');
  const desktop = !!(input && input.closest('.search-bar'));
  const ticket = latest + 1;
  latest = ticket;
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  let hits = [];
  if (terms.length) {
    const rows = await loadIndex();
    if (ticket !== latest) return;
    hits = rows.filter((row) => {
      const hay = `${row.title || ''} ${row.description || ''}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }
  results.replaceChildren(...hits.map((row) => renderRow(row, terms)));
  // desktop: the panel shows only while there are results (source behaviour)
  if (desktop && panel) panel.classList.toggle('float-panel-closed', hits.length === 0);
}

/** `?q=term` deep link: type the term into the header's visible search field. */
function applyQueryParam() {
  const q = new URLSearchParams(window.location.search).get('q');
  if (!q) return;
  let tries = 0;
  const run = () => {
    const desktop = window.matchMedia('(width >= 1024px)').matches;
    const input = document.querySelector(desktop ? '#search-bar input' : '#search-bar-inside input');
    if (!input) {
      tries += 1;
      if (tries < 100) setTimeout(run, 100);
      return;
    }
    if (!desktop) document.querySelector('#search-switch')?.click();
    input.value = q;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  run();
}

document.addEventListener('site-search', onSearch);
applyQueryParam();
