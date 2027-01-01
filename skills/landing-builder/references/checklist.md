# Verify before saying done

- [ ] Analysis was run first and its findings were used (fonts, palette, logo, alias, Tailwind version).
- [ ] Every interactive control is a glass component; nothing hand-rolled.
- [ ] The eight things in SKILL.md are all there (hierarchy, grid, type scale, one accent, WebGL hero, stagger, scroll-linked motion, micro-interactions).
- [ ] `tsc --noEmit` and the project's production build pass.
- [ ] `node tools/check.mjs <url>` passes. It only sees what loads by default: also open every tab, dialog and form state yourself.
- [ ] Screenshots at 1440 and 390 wide at: top, each pinned section mid-scroll, form, footer. Look at them; do not only check they exist.
- [ ] No horizontal scroll (`documentElement.scrollWidth <= innerWidth`).
- [ ] Console has no new errors on a fresh load.
- [ ] Reduced motion (emulate `prefers-reduced-motion: reduce`): everything readable, nothing moves.
- [ ] Keyboard: tab reaches every control, focus is visible, dialogs close with Escape.
- [ ] Light and dark both readable (contrast 4.5:1 on body text).
- [ ] No text is hidden until script runs (`JS_FLAG` present); the page reads with scripts off.
- [ ] No invented numbers, logos, quotes or customers.
- [ ] Said what could not be tested (real GPU/phone speed, Safari/Firefox).
