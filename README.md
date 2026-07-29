# StayRight — Airbnb Management

A rebuilt front-end for [stayright.co.uk/airbnb-management](https://www.stayright.co.uk/airbnb-management),
written in plain HTML, CSS and vanilla JavaScript — no build step, no framework, no dependencies.

## Stack

- **HTML5** — single page, semantic sections
- **CSS3** — custom-property design system, grid/flex layout, scroll-driven animation
- **Vanilla JS** — no libraries

## Design system

Colours are lifted from the live StayRight site:

| Token | Value | Use |
|---|---|---|
| `--navy-800` | `#070c29` | Primary background |
| `--navy-900` | `#05081c` | Deep background |
| `--cyan` | `#61d6f7` | Accent / glow |
| `--blue` | `#0075fe` | Gradient partner |
| `--teal` | `#1e667f` | Support accent |
| `--cream` | `#f7f2e2` | Light surface |
| `--sand` | `#cec8b1` | Light surface partner |

Typography:

- **Plus Jakarta Sans** — body / UI (Google Fonts)
- **Sentient** — signature display serif for headings (Fontshare)
- **Satoshi** — eyebrows and table headers (Fontshare)

## Sections

1. Preloader + scroll progress bar
2. Sticky nav with scroll spy and mobile drawer
3. Hero — animated aurora orbs, grid overlay, floating stat cards
4. Partner logo **marquee carousel**
5. Earnings calculator — live projection with animated figures and bars
6. Stats strip with **animated counters**
7. Services **grid** with filter **tabs** and cursor-spotlight cards
8. "Steps to launch" **tabs** with auto-advance
9. StayRight vs. alternatives **comparison table**
10. Why StayRight — split layout with counters
11. Properties **carousel** — drag, arrows, keyboard, snap
12. Testimonials — **tabs** (owners / guests) over two **carousels**
13. Team **grid** with hover reveal
14. FAQ **accordion**
15. Contact — cream/navy split card with validated form
16. Footer with `developerstudio.org` credit

## Interactions

- `IntersectionObserver` scroll reveal with per-element stagger
- `requestAnimationFrame` counters (easeOutCubic)
- Pointer-event drag-to-scroll carousels with snap and arrow state
- Full `prefers-reduced-motion` support

## Content protection

`js/main.js` disables right click, image dragging, copy/cut, text selection outside
form fields, and the common devtools/view-source shortcuts.

Note: this deters casual copying only. Anything served to a browser can still be read by a
determined visitor — it raises the bar, it is not a security control.

## Running locally

No build step. Open `index.html`, or serve the folder:

```bash
python -m http.server 8000
# then visit http://localhost:8000
```

## Deploying to Vercel

The repo is a static site with no build command.

1. Import the GitHub repo at [vercel.com/new](https://vercel.com/new)
2. Framework preset: **Other**
3. Build command: *(leave empty)*
4. Output directory: `.`

`vercel.json` already sets sensible cache headers and security headers.

## Credits

Design and development by **[developerstudio.org](https://developerstudio.org)**.
Brand assets, imagery and copy belong to StayRight LTD (Reg in UK 14574797).
