# Quantum Com · canvas

Local fonts with system fallbacks; no network assets. Palette roles, sizing and components follow `DESIGN.md`.

## Colors

| Token | Value | Use | Source |
|---|---|---|---|
| `--color-qc-green-400` | `#39FF39` | Primary action, active routes and focus | `src/styles/brand-tokens.css` |
| `--color-qc-green-600` | `#1FB51F` | Primary hover | `src/styles/brand-tokens.css` |
| `--color-qc-navy-950` | `#000033` | Base, primary action text | `src/styles/brand-tokens.css` |
| `--color-qc-white-50` | `#F5F5F5` | Headings, wordmark | `src/styles/brand-tokens.css` |
| `--color-qc-navy-900` | `#0A0A45` | Raised surfaces | `src/styles/brand-tokens.css` |
| `--color-qc-navy-800` | `#15155A` | Borders, surface hover | `src/styles/brand-tokens.css` |
| `--color-qc-ink-300` | `#B8BCD4` | Secondary copy on navy | `src/styles/brand-tokens.css` |
| `--color-qc-ink-500` | `#5A607F` | Secondary copy on light | `src/styles/brand-tokens.css` |
| `--color-qc-green-700` | `#0E7A0E` | Light links and focus | `src/styles/brand-tokens.css` |
| `--color-qc-surface-light` | `#F5F5F7` | Long reading | `src/styles/brand-tokens.css` |
| `--color-qc-border-light` | `#E3E4EC` | Light borders | `src/styles/brand-tokens.css` |
| `--color-qc-error` | `#E5484D` | Errors only | `src/styles/brand-tokens.css` |
| `--color-qc-warning` | `#F5A524` | Warnings only | `src/styles/brand-tokens.css` |

## Typography

| Token | Value | Use | Source |
|---|---|---|---|
| `--font-display` | `"Montserrat", ui-sans-serif, system-ui, sans-serif` | H1–3: 700/800, 900 only for hero | `src/styles/brand-tokens.css` |
| `--font-sans` | `"Inter", ui-sans-serif, system-ui, sans-serif` | Body and UI: 400/500/600 | `src/styles/brand-tokens.css` |
| `--font-mono` | `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` | Technical identifiers only | `src/styles/brand-tokens.css` |

## Radius

| Token | Value | Use | Source |
|---|---|---|---|
| `--radius-sm` | `8px` | Inputs and badges | `src/styles/brand-tokens.css` |
| `--radius-btn` | `10px` | Actions | `src/styles/brand-tokens.css` |
| `--radius-card` | `16px` | Cards | `src/styles/brand-tokens.css` |
| `--radius-panel` | `24px` | Featured panels | `src/styles/brand-tokens.css` |

## Layout

| Token | Value | Use | Source |
|---|---|---|---|
| `--container-site` | `1200px` | 12 columns | `src/styles/brand-tokens.css` |

## Gradient

| Token | Value | Use | Source |
|---|---|---|---|
| `--gradient-qc` | `linear-gradient(135deg, #39FF39 0%, #1FB51F 100%)` | Logo plus one emphasis maximum | `src/styles/brand-tokens.css` |

## Scale and spacing

`DESIGN.md` §§4–5: 0.875 / 1 / 1.125 / 1.25 / 1.5 / 2 / 2.5 / 3.5 / 4.5 rem (last hero only). Body ≥16 px; captions ≥13 px. Display tracking −0.01 to −0.02em. Space in 4 px steps: 4 8 12 16 24 32 48 64 96 128. Gutters 24 / mobile 16; sections 96–128 / mobile 64. Breakpoints 640, 768, 1024, 1280.

## Shadows

`DESIGN.md` §5: prefer 1 px borders. No named shadows.

## Motion

`DESIGN.md` §8: route motion or 200–300 ms section entrance, opacity and ≤12 px travel. No defined easing or stagger. Disable motion under reduced motion; `src/styles/brand-tokens.css` sets 0.01ms, one iteration and auto scrolling.

## Components

`DESIGN.md` §§2–3,6–7,10 and `src/styles/brand-tokens.css`: full `public/brand/vector-file.svg` on navy only, clear space, no transformations. Dark first; neon accents only (~5–10%), never neon on light. Header: centered navigation, EN/ES and Contact Sales. Hero: value, brief supporting copy, primary and secondary actions, orthogonal network with rounded turns and 45° cuts. Three equal Telecom / Fintech / Lifeline cards with Request a Quote / Discuss an Integration / Discuss Your Lifeline Market Launch. Product cards: rounded 1.5 px line icon, name, value and Learn more. Footer: logo, columns, sales, language and legal. Visible form labels; focus ring 2 px, offset 2 px.
