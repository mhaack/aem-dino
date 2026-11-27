/* eslint-disable */
/* global WebImporter */

import bannerParser from './parsers/banner.js';
import introParser from './parsers/intro.js';
import dinoOfMonthParser from './parsers/dino-of-month.js';
import categoriesParser from './parsers/categories.js';
import tagListParser from './parsers/tag-list.js';
import dinoMapParser from './parsers/dino-map.js';
import dinoFaktenCleanupTransformer from './transformers/dino-fakten-cleanup.js';
import dinoFaktenSectionsTransformer from './transformers/dino-fakten-sections.js';

const PAGE_TEMPLATE = {
  "name": "simple-page",
  "urls": [
    "https://dino-fakten.de/about/",
    "https://dino-fakten.de/datenschutz/",
    "https://dino-fakten.de/dino-des-monats/",
    "https://dino-fakten.de/impressum/",
    "https://dino-fakten.de/map/"
  ],
  "description": "Simple text pages: about, imprint, privacy, map and dino of the month.",
  "blocks": [
    {
      "name": "banner",
      "instances": [
        "#banner-wrapper"
      ]
    },
    {
      "name": "intro",
      "instances": [
        "#sidebar > div:first-child > div.card-base"
      ]
    },
    {
      "name": "dino-of-month",
      "instances": [
        "#sidebar widget-layout:has(#dotm)"
      ]
    },
    {
      "name": "categories",
      "instances": [
        "#sidebar widget-layout:has(#categories)"
      ]
    },
    {
      "name": "tag-list",
      "instances": [
        "#sidebar widget-layout:has(#tags)"
      ]
    },
    {
      "name": "dino-map",
      "instances": [
        "astro-island[opts*=\"DinoMap\"]"
      ]
    }
  ],
  "representativeUrl": "https://dino-fakten.de/about/",
  "sections": [
    {
      "id": "section-1",
      "name": "Banner",
      "selector": [
        "#banner-wrapper"
      ],
      "style": null,
      "blocks": [
        "banner"
      ],
      "defaultContent": []
    },
    {
      "id": "section-2",
      "name": "Sidebar: profile + Dino des Monats",
      "selector": [
        "#sidebar > div:first-child"
      ],
      "style": null,
      "blocks": [
        "intro",
        "dino-of-month"
      ],
      "defaultContent": []
    },
    {
      "id": "section-3",
      "name": "Sidebar: Kategorien + Tags",
      "selector": [
        "#sidebar-sticky"
      ],
      "style": null,
      "blocks": [
        "categories",
        "tag-list"
      ],
      "defaultContent": []
    },
    {
      "id": "section-4",
      "name": "Title card",
      "selector": [
        "#content-wrapper > div.card-base:has(h1)"
      ],
      "style": "white, centered",
      "blocks": [],
      "defaultContent": [
        "#content-wrapper > div.card-base:has(h1)"
      ]
    },
    {
      "id": "section-5",
      "name": "Main text card",
      "selector": [
        "#content-wrapper > div:not(.card-base):not(.footer)"
      ],
      "style": "white",
      "blocks": [],
      "defaultContent": [
        "#content-wrapper > div:not(.card-base):not(.footer)"
      ]
    },
    {
      "id": "section-6",
      "name": "Second card",
      "selector": [
        "#content-wrapper > div.card-base:not(:has(h1)):nth-child(2)"
      ],
      "style": "white, centered",
      "blocks": [
        "dino-map"
      ],
      "defaultContent": [
        "#content-wrapper > div.card-base:not(:has(h1)):nth-child(2)"
      ]
    },
    {
      "id": "section-7",
      "name": "Third card",
      "selector": [
        "#content-wrapper > div.card-base:not(:has(h1)):nth-child(3)"
      ],
      "style": "white",
      "blocks": [],
      "defaultContent": [
        "#content-wrapper > div.card-base:not(:has(h1)):nth-child(3)"
      ]
    }
  ]
};

const parsers = {
  'banner': bannerParser,
  'intro': introParser,
  'dino-of-month': dinoOfMonthParser,
  'categories': categoriesParser,
  'tag-list': tagListParser,
  'dino-map': dinoMapParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [dinoFaktenSectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [dinoFaktenCleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
