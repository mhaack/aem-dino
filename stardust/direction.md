---
_provenance:
  writtenBy: stardust:replica
  writtenAt: 2026-11-19T13:37:07Z
  againstInput: https://dino-fakten.de/
  readArtifacts:
    - stardust/current/PRODUCT.md
    - stardust/current/DESIGN.md
    - stardust/current/DESIGN.json
---

# Direction — preserve mode (same-design migration)

Mode: PRESERVE. The target spec is the captured current state of https://dino-fakten.de/,
promoted verbatim (no direct invocation, no creative decisions).

Promoted: current/PRODUCT.md → PRODUCT.md · current/DESIGN.md → DESIGN.md ·
current/DESIGN.json → DESIGN.json (at 2026-11-19T13:37:07Z).

Permitted deltas: ONLY the entries of stardust/replica/inconsistency-register.md
(empty — pure replica).

Fidelity: ia verbatim · design verbatim · content verbatim.

## Decision — out-of-scope link targets (E2 link audit, 2026-11-19)
Scope extension, not capture gap: the run's page scope is the home page only (site plan, 1 selected). Every internal target outside it — /dinos/*, /tags/*, /category/*, /about/, /dino-des-monats/, /map/, /impressum/, /datenschutz/, /rss.xml — is repointed to the source site (https://dino-fakten.de/…) in the page, nav and footer, so nothing 404s on the new host. Re-point them when those pages are migrated.
