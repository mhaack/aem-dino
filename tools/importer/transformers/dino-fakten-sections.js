/* eslint-disable */
/* global WebImporter */

/**
 * Section transformer for dino-fakten.de.
 * Template-driven: uses payload.template.sections (from page-templates.json).
 * Inserts section breaks (<hr>) in beforeTransform while selectors still
 * match, then adds Section Metadata blocks in afterTransform.
 * Sections whose selectors do not match (e.g. optional "Quellen" card) are skipped.
 */

const MARKER = 'data-excat-section-id';
const FIRST_MARKER = 'data-excat-section-first';

function findSectionElement(root, section) {
  const selectors = Array.isArray(section.selector)
    ? section.selector
    : [section.selector].filter(Boolean);
  for (const sel of selectors) {
    try {
      const el = root.querySelector(sel);
      if (el) return el;
    } catch (e) {
      // invalid selector, try next
    }
  }
  return null;
}

function getSections(payload) {
  const tpl = payload && payload.template;
  return (tpl && Array.isArray(tpl.sections)) ? tpl.sections : [];
}

export default function transform(hookName, element, payload) {
  const sections = getSections(payload);
  if (sections.length < 2) return;
  const document = element.ownerDocument || (payload && payload.document);

  if (hookName === 'beforeTransform') {
    // Resolve only sections present on this page.
    const present = sections
      .map((section) => ({ section, el: findSectionElement(element, section) }))
      .filter((s) => s.el);

    for (let i = present.length - 1; i >= 0; i -= 1) {
      const { section, el } = present[i];
      const isFirst = i === 0;
      if (isFirst && !section.style) continue;
      if (!el.parentNode) continue;
      const hr = document.createElement('hr');
      if (section.style) hr.setAttribute(MARKER, section.id);
      if (isFirst) hr.setAttribute(FIRST_MARKER, 'true');
      el.parentNode.insertBefore(hr, el);
    }
  }

  if (hookName === 'afterTransform') {
    const byId = {};
    sections.forEach((s) => { byId[s.id] = s; });

    const markers = [...element.querySelectorAll(`hr[${MARKER}]`)];
    for (let i = markers.length - 1; i >= 0; i -= 1) {
      const hr = markers[i];
      const section = byId[hr.getAttribute(MARKER)];
      if (section && section.style) {
        const meta = WebImporter.Blocks.createBlock(document, {
          name: 'Section Metadata',
          cells: { style: section.style },
        });
        hr.after(meta);
      }
      hr.removeAttribute(MARKER);
      if (hr.hasAttribute(FIRST_MARKER)) hr.remove();
    }

    // Any leftover first-section marker without style.
    element.querySelectorAll(`hr[${FIRST_MARKER}]`).forEach((hr) => hr.remove());
  }
}
