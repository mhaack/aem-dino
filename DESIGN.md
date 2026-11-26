---
name: Mia's Dino-Fakten (current state)
colors:
  primary: "oklch(.57 .14 75)"
  page-bg: "oklch(.95 .01 75)"
  card-bg: "#ffffff"
  btn-content: "oklch(.55 .12 75)"
  btn-regular-bg: "oklch(.97 .025 75)"
  deep-text: "oklch(.25 .02 75)"
  text-90: "rgba(0,0,0,.9)"
  text-75: "rgba(0,0,0,.75)"
  text-50: "rgba(0,0,0,.5)"
typography:
  family: "Roboto"
  h1: { fontSize: 40px, fontWeight: 700 }
  h2: { fontSize: 24px, fontWeight: 700 }
  h3: { fontSize: 18px, fontWeight: 700 }
  body: { fontSize: 16px, fontWeight: 400 }
rounded: { sm: 8px, md: 12px, lg: 16px, pill: 9999px }
spacing: { pageWidth: 75rem, shellMaxWidth: 1200px, contentMaxWidth: 872px, navbarHeight: 4.5rem, bannerHeightHome: 65vh }
---
<!-- stardust:provenance writtenBy=stardust:extract writtenAt=2026-11-19T13:42:00Z sources=_computed-styles.json,pages/index.json#customProps,assets/css -->

# Design — current state (descriptive)

**Theme.** Astro + Fuwari blog theme at hue 75 (amber). A warm off-white page (`--page-bg`) carries white rounded cards (`--radius-large` 1rem) with no shadows.

**Composition (home).** Full-bleed banner photo (65vh) behind a sticky white card navbar (4.5rem tall, logo + site name left, five nav links centre, search + scheme switch + display settings right). Below, a 1200px shell holds a two-column grid: a left sidebar (profile-style "Dino des Monats" card, "Kategorien" list with counts, "Tags" chips) and a 872px main column: an intro card (h1 + lede), the "Neueste Dinosaurier" heading card, then eight post cards — h3 title with an amber accent bar, tag meta with icons, excerpt, right-hand thumbnail.

**Type.** Roboto 400/500/700 throughout (self-hosted latin subset). h1 40/700, h2 24/700, h3 18/700, body 16/400, meta 14.

**Colour.** Amber primary `oklch(.57 .14 75)` for titles-hover, accent bars, buttons content; regular button bg `oklch(.97 .025 75)`; text at 90/75/50 % black.

**Motifs.** Radius 8px (buttons) and 16px (cards); pill tags; no gradients; transitions/scale-on-press on buttons.

**Footer.** Centered small text: copyright, Impressum / Datenschutz / RSS links, "Powered by Astro & Fuwari".
