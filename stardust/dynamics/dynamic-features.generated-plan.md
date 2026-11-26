<!-- stardust provenance: skill=stardust:dynamics · phase=plan draft · 2026-11-19T13:37:44.063Z · input stardust/current/_dynamics.json (1 pages, 5 findings) · target probe https://main--5013c7aa--aemcoder.aem.page -->
# Dynamic features — draft inventory (curate into `stardust/dynamic-features.md`)

One row per detected finding. Merge duplicates, drop noise, keep every axis honest. Columns: disposition = what we do · target = the delivery form (widget where no authored rows remain) · reproducibility = what it needs · status = where it stands (reference/triage.md).

| # | id | class | feature | pages | disposition | target | reproducibility | status | pattern | decision needed | notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | a-unknown-third-party-host-api-iconify-design | A | unknown third-party host api.iconify.design | 1/1 | static-snapshot | — | needs-human-capture | pending | inspect | inspect the XHR, add a vendor row |  |
| 2 | cr-client-framework-astro | CR | client framework astro | 1/1 | static-snapshot | content | self | pending | settled-dom-snapshot | inspect the consumer |  |
| 3 | d-first-party-data-file-get-pagefind-pagefind-entry-json | D | first-party data file GET /pagefind/pagefind-entry.json | 1/1 (reach 1/1) | data-fed | content | self | pending | sheet-sync | none (sync from the source origin) | **dead on target (404)** |
| 4 | l-listing-candidate-transition-flex-8-cards | L | listing candidate transition flex (8 cards) | 1/1 | index-backed | block | needs-business-decision | pending | listing-index-backed | index-driven or editorially curated? |  |
| 5 | t-unknown-third-party-host-static-cloudflareinsights-com | T | unknown third-party host static.cloudflareinsights.com | 1/1 | embed-passthrough | embed | needs-business-decision | pending | consent-gated-tags | which tags run on the new host; property ids |  |

## Triage

- **Ships autonomously (reproducibility `self`):** 2 row(s) — settled-dom-snapshot, sheet-sync.
- **One owner decision batch:** 3 row(s) — inspect the XHR, add a vendor row · index-driven or editorially curated? · which tags run on the new host; property ids.
- **Already delivered by the capture pipeline:** 0 row(s) — no work.
- **Host-bound on the target:** 1 of 1 probed API paths — the off-origin data work.
- **Martech:** no CMP · 0/0 route(s) enabled by the owner — `stardust/martech-handoff.md`.

## Phases

- **detect** — 1
- **capture** — 1
- **data** — 1
- **listings** — 1
- **tags** — 1
