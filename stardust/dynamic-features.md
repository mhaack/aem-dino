<!-- stardust provenance: skill=stardust:replica phase=preserve-direction (dynamics Phases 1–3) · 2026-11-19 · input stardust/dynamics/dynamic-features.generated-plan.md + stardust/current/pages/index.html -->
# Dynamic features — dino-fakten.de

## Listings contract
The home page's "Neueste Dinosaurier" listing (8 post cards) is delivered **document-first**: each card's title, link, tags, excerpt and thumbnail are authored rows of the block. No query-index read is needed for the in-scope page (the linked article pages are outside this run's scope). Fields an article page would emit when migrated later: `title`, `description`, `image`, `tags`, `published`.

## Features
| # | id | feature | class | reach | disposition | target | reproducibility | status | pattern | decision / owner | evidence |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | cr-client-framework-astro | Astro islands (settled DOM) | CR | 1/1 | static-snapshot | content | self | planned | settled-dom-snapshot | — (reason: islands only hydrate chrome controls, content is server-rendered; unfreeze: never) | `astro-island` in pages/index.html |
| 2 | a-unknown-third-party-host-api-iconify-design | icon fetch from api.iconify.design | A | 1/1 | static-snapshot | content | self | planned | settled-dom-snapshot | — (icons inlined as SVG in the recreation; no runtime fetch) | XHR to api.iconify.design (icon JSON) |
| 3 | d-first-party-data-file-get-pagefind-pagefind-entry-json | header search (Pagefind typeahead panel) | D | 1/1 | index-backed | widget | needs-business-decision | planned | search-index-backed | search corpus: only migrated pages are indexed on the new host (interim tier ships; owner names the corpus) | GET /pagefind/pagefind-entry.json → 200 on source, 404 on target (host-bound); #search-bar, #search-panel |
| 4 | l-listing-candidate-transition-flex-8-cards | "Neueste Dinosaurier" post cards | L | 1/1 | static-snapshot | block | needs-business-decision | planned | listing-index-backed | index-driven or editorially curated? Interim: authored rows (document-first) | 8 cards in #content-wrapper |
| 5 | t-unknown-third-party-host-static-cloudflareinsights-com | Cloudflare Web Analytics beacon | T | 1/1 | embed-passthrough | embed | needs-business-decision | planned | consent-gated-tags | owner enables route in martech contract | beacon.min.js, data-cf-beacon |
| 6 | t-pirsch-analytics | Pirsch analytics via p.dino-fakten.de proxy | T | 1/1 | embed-passthrough | embed | needs-business-decision | planned | consent-gated-tags | owner enables route in martech contract | script#pianjs pa.js |
| 7 | chrome-scheme-switch | light / dark / system colour-scheme switch | CR | 1/1 | rebuild-native | runtime | self | planned | chrome-interaction | — | #scheme-switch, #light-dark-panel |
| 8 | chrome-mobile-menu | mobile nav menu panel | CR | 1/1 | rebuild-native | runtime | self | planned | chrome-interaction | — | #nav-menu-switch, #nav-menu-panel |
| 9 | chrome-back-to-top | back-to-top button | CR | 1/1 | rebuild-native | runtime | self | planned | chrome-interaction | — | #back-to-top-btn |

## Decision batch
One message to the site owner:
1. **Analytics (rows 5–6):** both tags are carried over switched off in `stardust/martech-contract.json`; enable each route (and add the Pirsch data attributes / Cloudflare hostname) when the new host goes live — `stardust/martech-handoff.md`.
2. **Search corpus (row 3):** on the new host search covers the migrated pages only; the rest of the dinosaur articles stay on the source until they are migrated.
3. **Listing (row 4):** the "Neueste Dinosaurier" cards are authored by hand on the home page; say if they should instead be generated from an index once article pages are migrated.

## Register (decided-out)
| feature | reason | production statement |
|---|---|---|
| — | none | — |
