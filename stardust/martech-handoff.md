# Martech hand-off

Everything below is scaffolded **off**. To ship it, set `enabled: true` on `consent.cmp` and on each route in `stardust/martech-contract.json`, then re-run `deploy/scripts/martech-scaffold.mjs` and `dynamics/scripts/dynamics-check.mjs` to confirm the enabled tags load. Enabled tags load on `dino-fakten.de` only; preview with `?martech=on` (add `&consent=accept` to grant every category).

## Consent

- **CMP:** none detected
- **Model `none-on-source`:** the source shows no consent banner and loads both analytics tags unconditionally. The routes keep that behaviour (`category` null) once enabled; set a `category` only if a CMP is added later.
- **Categories:** no CMP configuration read — run `spec-martech.mjs` first, or decide categories with the owner.

## Routes

Both added by hand from the source HTML (the vendor table has no row for either); a re-run of `dynamics-plan.mjs --martech` drops them — re-add from `sourceAttrs`.

| id | vendor | src | CMP groups listing its host | enabled |
|---|---|---|---|---|
| pirsch-analytics | Pirsch Analytics via first-party proxy | `https://p.dino-fakten.de/static/files/pa.js` | — | false |
| cloudflare-web-analytics | Cloudflare Web Analytics | `https://static.cloudflareinsights.com/beacon.min.js` | — | false |

- **pirsch-analytics** needs its source attributes on the script tag (`id="pianjs"`, `data-hit-endpoint`, `data-event-endpoint`, `data-session-endpoint`; values in the contract's `sourceAttrs`). The scaffold loads routes by `src` only, so before enabling, either add those attributes in `scripts/martech.js` or load the tag from `head.html`.
- **cloudflare-web-analytics** is injected by the Cloudflare edge on the source. On the new host either enable Web Analytics for the new hostname in Cloudflare, or enable this route and set `data-cf-beacon` (token in `sourceAttrs`).

## Rewrite before go-live

Nothing found (or no tag-manager library read).
