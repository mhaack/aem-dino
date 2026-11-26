# Dynamics parity check — https://main--5013c7aa--aemcoder.aem.live — 2026-11-19T15:17:10.140Z

Replayed 13 checks over 10 features · pass 12 · fail 1. Flows, not presence.

| feature | class | status | check | result | detail | third-party requests |
|---|---|---|---|---|---|---|
| Astro islands (settled DOM) | CR | done | dom-count | PASS | 1 × main h1 (min 1) |  |
| Astro islands (settled DOM) | CR | done | no-page-errors | PASS | none on 1 page(s) |  |
| icon fetch from api.iconify.design | A | done | dom-count | PASS | 16 × header svg.icon (min 5) |  |
| icon fetch from api.iconify.design | A | done | consent-gate | PASS | no request to 1 gated host pattern(s) before consent |  |
| header search (Pagefind typeahead panel) | D | done | fetch-json | PASS | 200 · 1 rows · keys columns,data,offset,limit,total,:type |  |
| header search (Pagefind typeahead panel) | D | done | search-query | FAIL | 0 results (source 1) · no results · expected "Dinosaurier-Lexikon" MISSING · count 0 vs source 1 · top-1 titles differ — source: mia's dino-fakten - mein kleines dinosaurier-lexikon mit allen infos die du schon immer über dino's wissen wolltest. · here: (none) |  |
| "Neueste Dinosaurier" post cards | L | interim | dom-count | PASS | 8 × main .post-list article.post-card (min 8) |  |
| Cloudflare Web Analytics beacon | T | scaffolded-awaiting-owner | martech | PASS | no tag host requested (1 gated · 0 cross-site host(s) blocked) |  |
| Pirsch analytics via p.dino-fakten.de proxy | T | scaffolded-awaiting-owner | martech | PASS | no tag host requested (1 gated · 0 cross-site host(s) blocked) |  |
| light / dark / system colour-scheme switch | CR | done | dom-count | PASS | 3 × #light-dark-panel button[data-scheme] (min 3) |  |
| mobile nav menu panel | CR | done | dom-count | PASS | 5 × #nav-menu-panel a (min 5) |  |
| back-to-top button | CR | done | dom-count | PASS | 1 × #back-to-top-btn button (min 1) |  |
| martech: consent + tag routing | T | scaffolded-off | martech | PASS | no tag host requested (2 gated · 0 cross-site host(s) blocked) |  |

## Features without checks
