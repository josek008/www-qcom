# Núcleo de rutas

## Specs

### S1

Implement the design artboard design/quantum-home/01-routing-core.html

### S2

Artboard: design/quantum-home/01-routing-core.html

### S3

Title: Núcleo de rutas

### S4

Tradeoff: El mapa lateral explica la conexión y las tarjetas permiten comparar de un vistazo. El titular ocupa más líneas.

### S5

Implement it in the project's real stack. Use the artboard as the visual spec: map its parts to the project's existing components and styles, and do not copy the artboard HTML verbatim.

### S6

Take colors, typography, spacing, radius and shadows from design/system.md, the project's token source.

### S7

Report progress with the gentle_design tool: action "handoff", target "quantum-home/01-routing-core.html", status "in_progress" when you start; status "implemented" when it is done, with previewUrl set to the running app's loopback URL (localhost, 127.0.0.1 or [::1]) when one is running, so the canvas can compare it with the artboard.

### S8

This design is not linked to an ODD feature document: size it under the project's ODD rules as usual.

### S9

This handoff itself commits nothing.

### S10

Astro (última estable) + Tailwind v4, importando src/styles/brand-tokens.css.

### S11

FASE 3 — Base del proyecto
- Scaffold de Astro, layout base, header/footer, selector de idioma, tokens, tipografías, favicon (32, 180, 512 a partir de public/brand/favicon.png y vector-file.svg), SEO base (títulos, descripciones, Open Graph, sitemap, robots, schema Organization).
- Componentes: Button (primary/secondary/ghost), Card de solución, Card de pilar, Section, Eyebrow, tabla Lifeline responsive, formulario de contacto con campo "Tipo de interés".

## Tasks

- [x] T1 (verified: sync, isolated token build, review approved; no commit) — Scaffold Astro, declare dependencies in the package manifest, and configure Tailwind v4 and global styles with brand tokens. (S5–S6, S10–S11)
- [x] T2 (verified) — Build the components, layout and assets, implement the localized artboard, and verify the handoff. (S1–S11)

## Log

### L2

T2 verified (S1–S11). S7 handoff: `implemented` for `quantum-home/01-routing-core.html`; canvas comparison at http://127.0.0.1:4321/. All 5 tests passed. Neither `/` nor `/es/` showed horizontal overflow at 375 px or 1440 px. No commit.

### L1

Implement the design artboard design/quantum-home/01-routing-core.html

Artboard: design/quantum-home/01-routing-core.html
Title: Núcleo de rutas
Tradeoff: El mapa lateral explica la conexión y las tarjetas permiten comparar de un vistazo. El titular ocupa más líneas.

Implement it in the project's real stack. Use the artboard as the visual spec: map its parts to the project's existing components and styles, and do not copy the artboard HTML verbatim.
Take colors, typography, spacing, radius and shadows from design/system.md, the project's token source.

Report progress with the gentle_design tool: action "handoff", target "quantum-home/01-routing-core.html", status "in_progress" when you start; status "implemented" when it is done, with previewUrl set to the running app's loopback URL (localhost, 127.0.0.1 or [::1]) when one is running, so the canvas can compare it with the artboard.
This design is not linked to an ODD feature document: size it under the project's ODD rules as usual.
This handoff itself commits nothing.
