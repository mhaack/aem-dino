# Dynamic features — plan (dino-fakten.de)

| phase | rows | deliverable | authoring contract | verification | owner decision | effort |
|---|---|---|---|---|---|---|
| capture | 1, 2, 4 | settled content in the archetype + EDS blocks; icons inline SVG | post-card rows: title link · tags · excerpt · image | content-diff 0 🔴 at 1440/360 | listing source (row 4) | in recreate |
| chrome | 7, 8, 9 | header/runtime JS: scheme switch, mobile menu, back-to-top | nav document (links), no authored config | motion-observe parity + published-origin check | — | in recreate/deploy |
| search | 3 | `widgets/search` typeahead over `/query-index.json` (helix-query.yaml in code branch) | none (widget) | dynamics-check `search-query` presence on published origin | corpus | rollout D2 |
| tags | 5, 6 | scripts/martech.js scaffolded, all routes disabled | contract only | dynamics-check martech feature | enable routes | done (scaffold) |
