---
name: landing-builder
description: Build or upgrade a landing page by first analysing the project's own files, then installing the Liquid Glass component kit and the scroll-driven motion effects from this repo, and adding new ones. Use when the user asks for a landing page, hero, section opener, scroll effect, glass button, or to make a page look designed rather than generated.
---

# Landing builder

You build landing pages in an existing project. Three rules are not optional.

1. **Analyse the project before you write anything.** Run `node tools/analyze.mjs <project>` (from this repo) and read the output. Then read the project's own layout, global CSS, two or three existing components, and its brand assets. Say in two or three lines what you found and what you will keep (fonts, colours, logo, copy tone).
2. **Install the glass kit; never re-implement it.** Every button, tab, switch, input, select, dialog, menu, accordion and card on the page is a glass component from `kit/glass`. Run `node tools/install.mjs <project>`. If the project already has a glass kit, reuse it. Do not edit the files in `glass/`.
3. **Use the moving effects, and add your own.** The page uses the effects in `references/effects.md` where they fit the content, and at least one new motion idea the kit does not have yet (put new ones in `components/glass-kit/motion/` using the same rules, see `references/effects.md`, "Writing a new effect").

## Eight things every page has

Do all of these, and say in the report how each was done.

1. **Visual hierarchy.** One headline, one primary button on screen at a time; everything else is visibly quieter.
2. **12-column grid.** Lay sections out with `.gl-cols` and `--col` (`styles/design.css`), not one-off column widths.
3. **Type scale.** Sizes come from `--gl-step--1` to `--gl-step-5`. No other font sizes for headings and body.
4. **One accent colour.** Set `--gl-accent`; use `--gl-accent-text` and `--gl-accent-fill` for its shades. No second hue.
5. **WebGL hero.** `ShaderHero` over a real photo, or `AuroraBackground` / `PondRipple` when there is none. One per page.
6. **Staggered reveal.** `Stagger onLoad` for the hero copy, `Stagger` for section openers, `.gl-rows-in` for lists.
7. **Scroll-linked motion.** At least one thing whose position follows the scroll (`useScroll`, `ExplodeScroll`, `ScrollWords`), plus `ScrollProgress`.
8. **Micro-interactions.** `.gl-press` on buttons, `.gl-underline` on links, `.gl-zoom` on pictures, a hover state on rows.

`examples/demo/app/restaurant` shows all eight together.

## Steps

0. **Analyse** (rule 1). Stop and tell the user if React is below 19, there is no Tailwind, or there is no `@/*` alias; the install notes say how to fix each.
1. **Brand.** Rewrite `styles/tokens.css` values (`--gl-accent`, `--gl-ink`, `--gl-paper`, ...) from the project's palette. Never invent a palette when the project has one. Reuse its fonts.
2. **Install.** `node tools/install.mjs <project>`. It copies the kit, carries the brand colours into `styles/brand.css`, adds the CSS imports and `JS_FLAG`; do whatever it lists as "still to do by hand" and check its edits. Run the project's build once to prove it still builds before adding the page.
3. **Plan the page** from the real content: what the thing is, who it is for, what it does, proof, one action. Pick sections from `references/sections.md` and ready-made components from `references/domains.md`. Write the copy in plain words; no filler, no invented numbers or customers.
4. **Build.** Glass components from `references/glass.md`; effects from `references/effects.md`. One effect per section at most; the page should have a rhythm (a loud moment, then quiet).
5. **Verify** (`references/checklist.md`): run `node tools/check.mjs <url>` and look at its screenshots; type-check, production build, screenshots at 1440 and 390 wide at several scroll positions, no horizontal overflow, console clean, reduced motion tested, keyboard reachable.
6. **Report** what you built, what you could not test (real phone speed, other browsers), and anything you assumed.

## Files

- `references/effects.md`: every moving effect, what it is for, props, and how to write a new one.
- `references/domains.md`: shared sections and the components for each kind of business.
- `references/glass.md`: every glass component, when to use it, sizes, and the rules that keep it looking right.
- `references/sections.md`: section recipes (hero, proof, how it works, features, pricing, FAQ, form, footer).
- `references/checklist.md`: what to verify before saying it is done.
- `../../prompts/`: the default prompts (`00-master.md` is the one to paste).
