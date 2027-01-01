# Effects

All live in `kit/motion` (installed to `components/glass-kit/motion`) and are styled by `motion.css` through `--gl-*` tokens. Each holds still under `prefers-reduced-motion`, and content is readable without script.

| Effect | Use it for | Notes |
|---|---|---|
| `AuroraBackground` | A dark hero/stage with slow flowing colour | WebGL; wrap in `[data-gl-stage]`; colours via `AURORA_VIOLET/OCEAN/EMBER` or your own. Falls back to flat dark. |
| `ScrollWords` | A statement that types in as you scroll | Rise-and-unblur per word. Lives inside a `[data-gl-pin]` tall element with a `.gl-pin__sticky` child. |
| `ExplodeScroll` | "How it works" with 3 to 5 parts | One isometric stack comes apart as you scroll; each piece gets a title and a line. Phone shows a list. |
| `WordWheel` | "Built for ___" swapping words | Auto-rotates with a pause button; screen readers get the full list. |
| `Reveal` | Fade-up as things enter | Needs `JS_FLAG` in `<head>`, else content just shows. |
| `CountUp` | A number that counts when seen | Optional `format`. |
| `GlassNavBar` | A nav whose background is glass | lens / frost / still states chosen by device capability. |
| `PondRipple` | A hero ground that ripples under the pointer | Put `data-gl-ground` on the static grid it replaces. |
| `PourScroll` | A section that fills with colour as it scrolls in | Duplicate content goes inside `PourScroll`. |
| `MagneticArea` | Buttons that lean toward the pointer | Pointer devices only. |
| `SpotlightCard` | Cards with a light that follows the pointer | Pure CSS gradient, very cheap. |
| `Marquee` | A drifting row of logos or quotes | Pauses on hover; duplicate set is `aria-hidden`. |
| `ScrambleText` | A word that settles out of random letters | Real text is always in `aria-label`. |
| `ScrollProgress` | A thin reading-progress bar | Fixed at the top. |
| `TiltReveal` | A screenshot or panel that stands up out of 3D as it scrolls in | CSS 3D. |
| `DotGlobe` | A turning 3D sphere of dots (reach, network) | Canvas; decorative, say the meaning in text. |
| `LiquidImage` | A picture that ripples under the pointer | WebGL over a real `<img>`; same-origin images. |
| `ShaderHero` | A photo hero with heat haze, embers and a light that follows the pointer | WebGL over a real `<img>`; same-origin; still under reduced motion. Tune `heat`, `embers`, `tint`. |
| `Stagger` | Headline, text and buttons arriving one after another | Wraps each child in `Reveal` with a rising delay. Pass `onLoad` for anything on the first screen. |
| `.gl-press`, `.gl-underline`, `.gl-zoom`, `.gl-rows-in` | Micro-interactions on buttons, links, pictures, lists | CSS classes, no script. |

## Rhythm

Do not stack effects. A good page: one loud opener (aurora, pond or pour), one pinned scroll moment (`ScrollWords` or `ExplodeScroll`), quiet sections with `Reveal` and `SpotlightCard`, one small delight (`Marquee`, `ScrambleText`). Never two pinned sections back to back.

## Writing a new effect

The kit grows. When the page needs motion nothing here covers, write it as a new file in `motion/` and follow these rules:

1. A client component with a small prop API; `'use client'` at the top.
2. Class names start with `gl-`; styles go in `motion.css`; colours only from `--gl-*` tokens.
3. Work from `transform`, `opacity` and `filter` only (no layout properties in a scroll loop). Batch reads then writes; use `requestAnimationFrame`; remove listeners on cleanup.
4. Pointer effects check `matchMedia('(pointer: fine)')`. Scroll effects use `IntersectionObserver` or one passive scroll listener.
5. Honour reduced motion (`useReducedMotion` or a CSS media query): show the end state, no movement.
6. Content is in the markup from the start (SSR-safe, no-script-safe, screen-reader-safe). Decorative layers are `aria-hidden`.
7. Add it to `motion/index.ts`, add a demo block in `examples/demo/app/page.tsx`, and add a row to the table above.
