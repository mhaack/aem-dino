/* eslint-disable */
/* global WebImporter */

/**
 * Cleanup transformer for dino-fakten.de (Astro/Tailwind).
 * Removes site chrome (navbar, panels, footer, back-to-top, prev/next links),
 * non-authorable markup and tracking attributes. Generic across templates.
 */

// Chrome that must go before block parsing (affects block/section matching).
const CHROME_SELECTORS = [
  '#config-carrier',
  '#navbar-wrapper',
  '#navbar',
  '#nav-menu-panel',
  '#search-panel',
  '#light-dark-panel',
  '#back-to-top-btn',
  '.back-to-top-wrapper',
  'div.footer',
  'footer',
  'header',
  'nav',
  'script',
  'style',
  'noscript',
  'link',
  'iframe',
  'template',
  // Client-side apps: not authorable content. The interactive DinoMap on /map/ is kept:
  // the dino-map parser turns it into the dino-map block.
  'astro-island:not([opts*="DinoMap"])',
];

function removeAll(root, selectors) {
  selectors.forEach((sel) => {
    root.querySelectorAll(sel).forEach((el) => el.remove());
  });
}

export default function transform(hookName, element, payload) {
  const root = element;

  if (hookName === 'beforeTransform') {
    removeAll(root, CHROME_SELECTORS);

    // Empty previous/next post link pair at the end of #content-wrapper.
    root.querySelectorAll('#content-wrapper > div').forEach((div) => {
      const cls = div.classList;
      if (cls.contains('flex') && cls.contains('justify-between')
        && cls.contains('flex-col') && cls.contains('mb-4')
        && !cls.contains('card-base')) {
        div.remove();
      }
    });

    // Sidebar widgets may be rendered twice; keep only the #sidebar copy.
    root.querySelectorAll('widget-layout').forEach((w) => {
      if (!w.closest('#sidebar')) w.remove();
    });
    ['dotm', 'categories', 'tags'].forEach((id) => {
      root.querySelectorAll(`[id="${id}"]`).forEach((el) => {
        if (!el.closest('#sidebar')) el.remove();
      });
    });

    // Post header tag line: the source renders "meta icon | link / link" with a
    // hidden leading divider. Author it as one paragraph of tag links separated
    // by " / " (as the home page's post-list tag lines are).
    root.querySelectorAll('#post-header').forEach((header) => {
      const links = [...header.querySelectorAll('a[href*="/tags/"]')];
      if (!links.length) return;
      const row = links[0].closest('.meta-icon')
        ? null
        : (header.querySelector('.meta-icon') || {}).parentElement;
      const container = (row && row.parentElement && row.parentElement !== header)
        ? row.parentElement
        : links[0].parentElement;
      const p = root.ownerDocument.createElement('p');
      links.forEach((a, i) => {
        if (i) p.append(' / ');
        const link = root.ownerDocument.createElement('a');
        link.href = a.getAttribute('href');
        link.textContent = a.textContent.trim();
        p.append(link);
      });
      container.replaceWith(p);
    });

    // "Alle Dinos" letter group headers (<div id="dinos-a">A</div><div>6 Dinos</div>):
    // author them as an h2 letter heading and a count paragraph. EDS gives the h2
    // the id "a", so the A-Z jump links (#dinos-a) are rewritten to match.
    root.querySelectorAll('#content-wrapper > div').forEach((row) => {
      const letter = row.querySelector(':scope > [id^="dinos-"]');
      if (!letter) return;
      const doc = root.ownerDocument;
      const h2 = doc.createElement('h2');
      h2.textContent = letter.textContent.trim();
      const parts = [h2];
      const count = [...row.children].find((c) => c !== letter && c.textContent.trim());
      if (count) {
        const p = doc.createElement('p');
        p.textContent = count.textContent.trim();
        parts.push(p);
      }
      const wrap = doc.createElement('div');
      // section selector hook (page-templates.json dino-overview section-5)
      wrap.className = 'dino-letter-group';
      wrap.append(...parts);
      row.replaceWith(wrap);
    });
    root.querySelectorAll('a[href^="#dinos-"]').forEach((a) => {
      a.setAttribute('href', `#${a.getAttribute('href').slice('#dinos-'.length).toLowerCase()}`);
    });

    // Heading permalink anchors ("#" links inside headings, e.g. "Über mich#").
    root.querySelectorAll('h1 a[href^="#"], h2 a[href^="#"], h3 a[href^="#"]').forEach((a) => {
      if (a.textContent.trim() === '#' || !a.textContent.trim()) a.remove();
    });

    // "Quellen" (sources) card title is a styled <p> in the source: author it as a heading.
    root.querySelectorAll('#content-wrapper > div.card-base').forEach((card) => {
      const first = card.firstElementChild;
      if (first && !/^H[1-6]$/.test(first.tagName) && first.textContent.trim() === 'Quellen') {
        const h2 = root.ownerDocument.createElement('h2');
        h2.textContent = 'Quellen';
        first.replaceWith(h2);
      }
    });

    // Decorative inline SVG icons (sprites, nav/meta icons). Keep those inside
    // block instances of the current template so parsers (e.g. cards-facts)
    // can still read them.
    const blockSelectors = [];
    const tpl = payload && payload.template;
    if (tpl && Array.isArray(tpl.blocks)) {
      tpl.blocks.forEach((b) => (b.instances || []).forEach((s) => blockSelectors.push(s)));
    }
    root.querySelectorAll('svg').forEach((svg) => {
      const inBlock = blockSelectors.some((sel) => {
        try { return !!svg.closest(sel); } catch (e) { return false; }
      });
      if (!inBlock) svg.remove();
    });
  }

  if (hookName === 'afterTransform') {
    // Leftover chrome / non-content (never touch HTML comments here).
    removeAll(root, [
      'script', 'style', 'noscript', 'link', 'iframe', 'template',
      '#config-carrier', '#back-to-top-btn', '.back-to-top-wrapper',
      'div.footer', 'footer', 'header', 'nav',
    ]);

    // Remaining decorative SVGs outside block tables.
    root.querySelectorAll('svg').forEach((svg) => {
      if (!svg.closest('table')) svg.remove();
    });

    // Tracking / framework attributes. Keep the section transformer's markers
    // (data-excat-section-*): it runs after this one and removes them itself.
    root.querySelectorAll('*').forEach((el) => {
      [...el.attributes].forEach((attr) => {
        const n = attr.name;
        if (n.startsWith('data-excat-section-')) return;
        if (n.startsWith('data-') || n.startsWith('on') || n === 'style') {
          el.removeAttribute(n);
        }
      });
    });
  }
}
