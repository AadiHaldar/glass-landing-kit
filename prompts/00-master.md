# Master prompt (paste this)

Build a landing page for **[what it is, who it is for, the one action you want]** in **[project folder]**.

Follow the landing-builder skill in this repo (`skills/landing-builder/SKILL.md`). In order:

1. **Analyse the project first.** Run `node tools/analyze.mjs [project folder]`, then read its layout, global CSS, a few existing components and its brand assets. Tell me in three lines what you found and what you will keep. Do not write code before this.
2. **Install the glass kit** with `node tools/install.mjs [project folder]` and wire it as it says. Every button, tab, switch, input, select, dialog, menu, accordion and card must be a glass component from the kit. Do not re-implement them or edit the kit.
3. **Use the moving effects** from the kit where they fit the content (aurora, scroll words, exploded view, word wheel, reveal, count-up, pond ripple, pour, magnetic buttons, spotlight cards, marquee, scramble text, progress bar), with a sensible rhythm rather than all at once. **Add at least one effect of your own** that the kit does not have, following the rules in `references/effects.md`.
4. Do all "Eight things every page has" from the skill: visual hierarchy, 12-column grid, type scale, one accent colour, WebGL hero, staggered reveal, scroll-linked motion, micro-interactions. Then use my brand (colours, fonts, logo) from the project. Plain, specific copy; no invented numbers, customers or logos.
5. **Verify** with `references/checklist.md` (type-check, build, screenshots at 1440 and 390, reduced motion, keyboard) and tell me what you could not test.

[Optional: sections I want / things to avoid / reference sites]
