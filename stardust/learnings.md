# Learnings — dino-fakten.de replica (2026-11-19)

- aem.live served stale code (styles.css, header, scripts.js) for up to max-age 7200 after pushes; admin cache purges returned 200 but browser-style requests kept the old copy. Verify live code with a cache-busting query and plan live-host gates after expiry.
- chrome-explore's search typeahead on the source (Pagefind results arriving late) leaked into the next control's hover state (39 page links in a theme panel). Record the header contract with `--max-typeahead 0` when search data is a dynamics row, and gate the search flow with dynamics-check instead.
- Fuwari's theme panel is a transparent `pt-5` hover-bridge wrapper around the card; replicate the wrapper or the open-state crop misses by ~18 px.
- The boilerplate's `roboto-fallback` `local('Arial')` alone fails in containers without Arial; list metric-compatible locals (Liberation Sans, Arimo, Helvetica).
- Single-page scope: nav/footer root-relative links to uncaptured pages must be repointed to the source, not left root-relative (they 404 on the new host).
