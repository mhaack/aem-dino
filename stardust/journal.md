# Journal — dino-fakten.de replica

## Extract — home page captured live, brand surface recorded (2026-11-19)
- `crawl.mjs --pages https://dino-fakten.de/ --dynamics`: 1/1 page, Playwright live render, HTTP 200, waitMode medium 2500 ms, full-page screenshot; vision check ok.
- Site is Astro + Fuwari theme (hue 75). Roboto 400/500/700 (latin, open licence) downloaded; source CSS saved under `current/assets/css/`; 9 media files saved.
- Census at 1440/360; cap-probe: shell 1200px, content 872px, probe 2560.
- Dynamic reach: Pagefind search (5 same-site JSON endpoints), Cloudflare Insights beacon, analytics script on p.dino-fakten.de, scheme switch (hydrated astro-islands).
- Page type: index → `landing` (home). Provenance 1/1 live.

## Preserve direction — verbatim promotion, empty register, dynamics triaged (2026-11-19)
- current/PRODUCT.md, DESIGN.md, DESIGN.json promoted verbatim to the project root; `stardust/direction.md` records preserve mode.
- Inconsistency register: empty — pure replica.
- Dynamics: detect + plan (`--martech`, target probe on main--5013c7aa--aemcoder.aem.page) → 9 curated rows in `stardust/dynamic-features.md`, all with dispositions (3 self chrome rebuilds, search index-backed widget, listing document-first, 2 analytics tags embed-passthrough).
- Martech: no CMP on source; Pirsch (first-party proxy) + Cloudflare Web Analytics added as disabled routes; `scripts/martech.js` scaffolded (0 routes enabled).
- Publish decision recorded in `stardust/eds-conversion-log.md`.

## Recreate + source-fidelity gate — home archetype gated at 1440 and 360 (2026-11-19)
- Prototype `stardust/prototypes/index-proposed.html` (+ `css/canon.css`, `css/index.css`, `js/chrome.js`) generated from the captured DOM's content (verbatim) into clean markup by `stardust/.work/build-proto.mjs`; values lifted from the source Tailwind/Fuwari CSS and measure.mjs boxes (root 14px <768, 16px ≥768; banner 65vh/40vh translate ≥1024; grid 17.5rem + auto).
- iter1: 1440 0.14%, 360 3.88% (+53px: sidebar image rendition — fixed by lifting srcset/sizes). iter2: 0.00% both. iter4 (extended once for an instrument defect): 0.00%, Δh 0, content-diff 0 🔴, clip 0, cap-probe PASS.
- Residual accepted: gate.sh's default chrome-parity auto-detects the live header as the page-wide wrapper div; region-scoped parity exits 0 (`gates/index-*/chrome-parity-regions.txt`).
- Motion: observed live vs build — 11 parity at 1440, 6 at 360, 0 missing (scheme switch cycle, hover panel, float panels, back-to-top >600px, banner fade-in).
- Prototype table: gate-all --stage prototype 1/1 PASS at 1440 and 360. State: index approved (hands-off).

## Migrate plan + render — home archetype placed in the migrated tree (2026-11-19)
- plan: 1 page in scope (index, landing, archetype branch A); no siblings to fork.
- render: `migrate.mjs render index --canon-css stardust/prototypes/css/canon.css` → `stardust/migrated/index.html`, 41 assets bundled; 58 internal links point at out-of-scope pages (repointed to the source in E2).
- modules: banner, intro, post-list, dino-of-month, categories, tag-list.

## Migrate state-and-report — index migrated (2026-11-19)
- `state.mjs advance index --to migrated`; 1/1 page migrated (archetype tier). Sibling pixel gates are earned in C-deliver on the published origin.

## Rollout A-inventory — 1 page, 1 template (2026-11-19)
- `inventory.mjs` → coverage/pages.json, templates.json; rollout.json site.da = aemcoder/5013c7aa@main, liveHost main--5013c7aa--aemcoder.aem.live.

## Rollout B-block — 6 distinct blocks, representative-first plan (2026-11-19)
- blocks.mjs/plan.mjs: banner, intro, post-list, dino-of-month, categories, tag-list — all convert on index (the only page).

## Rollout B2-dynamic — fresh detect matches the curated triage (2026-11-19)
- Fresh `dynamics-detect` (stardust/.work/dynamics-fresh): 5 findings, all already rows 1–5 of `stardust/dynamic-features.md` (9 rows, every one dispositioned). No new surface; C may proceed.

## Rollout C-deliver unit foundation — chrome, styles, fonts live (2026-11-19)
- Foundation subagent: styles/, fonts (Roboto latin 400/500/700), favicon, header/footer blocks (template-slotted), nav/footer docs published (noindex), runtime-contract.json; lint clean; frozen; code feb87df.
- Header contract: source recorded (stardust/chrome/header-source.json). Shell compare on the preview 404 page: keyboard@360 fixed; the 1440 scheme-hover panel findings are re-measured on the delivered home page (a body-less shell cannot show them).

## Rollout C-deliver unit archetype-index — home page live, gated on preview (2026-11-19)
- 6 blocks (banner, intro, post-list, dino-of-month, categories, tag-list), content/index.html PUT → preview → published. Gate row: 1440 0.15% Δh 0, 360 0.88% Δh −2, clipped 0, missing 0; crop header/footer 0.00%.
- Out-of-scope internal links repointed to https://dino-fakten.de/…. 2 foundation requests queued (font fallback, scheme-hover panel finding). Cluster `index` has no siblings — recorded done empty.

## Rollout C-deliver unit gate-all — roster passes at both widths (2026-11-19)
- `gate-all.mjs --skip-existing` on the preview origin: 1440 1/1 PASS, 360 1/1 PASS (pixel, height, clip, content-presence); coverage updated from both summaries.

## Rollout C-deliver final — foundation requests applied, C-deliver closed (2026-11-19)
- Fallback font stack fixed in styles.css; banner override dropped; scheme panel restructured to the source's wrapper + card. Archetype re-gated on preview: 1440 0.15%/Δh0, 360 0.88%/Δh−2, PASS.
- Header contract re-recorded with typeahead excluded (the source's search results leaked into the next control — instrument artifact; search corpus is dynamics row 3). Preview compare: 0 errors, 1 motion warning. The live-host compare is re-run once the aem.live CDN serves the new code.

## Rollout D-site — sitemap served 1 = assembled 1, root answers 200 (2026-11-19)
- Source root serves the page itself → delivered as the root `index` document; `/` = 200 on aem.page and aem.live. No redirects needed (the single in-scope page keeps its path; out-of-scope targets point at the source site) → `stardust/redirects.tsv` header only, no sheet rows to publish.
- /nav, /footer published with `robots: noindex`. `assemble.mjs --verify-origin` exit 0.

## Rollout D2-dynamic — search widget over query-index, parity 9 rows (2026-11-19)
- helix-query.yaml + `widgets/search` (typeahead over /query-index.json, lazily wired in scripts.js); query-index live. Corpus = migrated pages only (owner decision, row 3): "dino" → 1 result here vs 59 on the source, both recorded.
- `stardust/dynamics/parity.json` 9 rows; dynamics-check preview 13/13 PASS, live 12/13 — the search check fails only because aem.live serves a stale cached scripts.js (max-age 7200) to browser requests; re-run before handoff end.
- Header inputs changed to plain inputs (source has no native search clear button). Martech: all contract parts disabled, verified by the martech check.

## Rollout E-full-site — 1/1 verified on aem.live (2026-11-19)
- verify.mjs --base live: 1 verified, 0 failed; published-origin gate rows (1440/360 PASS) applied to coverage. No restoreAtDelivery entries on the archetype.

## Rollout E2-link-audit — 29 hrefs, 0 broken internal (2026-11-19)
- nav/footer root-relative links to out-of-scope pages (would 404) repointed to the source site and re-published; decision recorded in direction.md. localize-links: 0 to localize (no in-scope targets besides /).
- GET of all 29 unique hrefs on the live tree: all 200 except artstation.com (external, 403 to non-browser clients — the source links it identically).

## Rollout F-optimize — health 100, 0 open P1 (2026-11-19)
- optimize.mjs on live: P1 0 · P2 0 · P3 0 open; 2 source-parity notes (no JSON-LD, 116-char title — both as on the source, not scored).

## Rollout G-aem — nothing to autofix (2026-11-19)
- autofix-aem dry-run: 0 candidates (no open findings).

## Rollout H-report — 1 page, 1 template, 6 blocks delivered (2026-11-19)
- Pages 1/1 verified and live; templates 1; blocks 6 + header/footer + search widget; quality: health 100, 0 open findings; gate 1440 0.15% / 360 0.88%. To deliver: none in scope. Learnings in stardust/learnings.md.

## Rollout I-dashboard — dashboard written (2026-11-19)
- stardust/rollout/dashboard/index.html + data.json.

## Handoff — home page delivered and published, run complete (2026-11-19)
- migrate → rollout A…I: 1/1 page live on aem.live, gate-all PASS (1440 0.15% Δh0, 360 0.88% Δh−2), verify 1/1, optimize 0 open findings, runner done-check complete.
- Residual (CDN only): aem.live keeps serving the pre-fix header/styles/scripts copies until their max-age expires (~16:33 UTC). On preview (current code) the header contract has 0 errors and dynamics-check passes 13/13; the live copies of `stardust/chrome/header-parity.json` (1 panel-visual error) and the live search check (12/13) predate the fix. Re-run chrome-explore/chrome-compare and dynamics-check against aem.live after expiry to refresh those records.
