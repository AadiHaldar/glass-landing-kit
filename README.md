# Glass Landing Kit

A Claude skill, prompt pack and component kit for building landing pages that look designed. Give Claude one prompt and it will:

1. **Analyse your project's files first** (framework, Tailwind, fonts, colours, logo, existing components).
2. **Install every Liquid Glass component** (buttons, tabs, switches, inputs, selects, dialogs, menus, accordions, cards).
3. **Build from ready-made components**: shared sections plus folders for SaaS, shop, restaurant, health, education, agency, finance and property.
4. **Add the moving effects** (aurora background, scroll-typed words, exploded scroll view, pond ripple, pour, word wheel, reveal, count-up) **and our own** (magnetic buttons, spotlight cards, marquee, scramble text, scroll progress), , plus 3D tilt, a dot globe and a liquid image; it writes new ones when the page needs them.
5. **Check the result** with one command (screenshots, overflow, errors, labels, reduced motion).

React 19, Next.js (App or Pages router) or Vite, Tailwind v3 or v4.

## Use it

```bash
git clone <this repo> && cd glass-landing-kit
npm install
```

Then, in Claude Code opened on your project, paste `prompts/00-master.md` (fill in the brackets). Or by hand:

```bash
node tools/analyze.mjs ../my-project      # what the project is, what the kit still needs
node tools/install.mjs ../my-project      # copy the kit in, add dependencies, wire CSS, brand colours and layout
node tools/check.mjs http://localhost:3000  # check the running page (needs: npm i -D playwright)
```

To make Claude always follow it, copy `skills/landing-builder` into `~/.claude/skills/` (or your project's `.claude/skills/`), or keep `CLAUDE.md` / `AGENTS.md` from this repo in the project root.

## See it

```bash
npm run demo        # http://localhost:3010: every component and effect on one page
```

`http://localhost:3010/restaurant` is a finished restaurant page with its own fonts, colours and photography (the business is made up; the photos were generated with Canva AI).

## What is in here

| Path | What |
|---|---|
| `skills/landing-builder/` | The skill: steps, effects catalogue, glass rules, section recipes, checklist |
| `prompts/` | The default prompt (`00-master.md`) and single-stage prompts |
| `kit/glass/` | The Liquid Glass UI components, bundled unmodified |
| `kit/sections/`, `kit/domains/` | Shared page sections and per-business components |
| `kit/motion/` | The scroll and pointer effects, plus `motion.css` |
| `kit/theme/`, `kit/styles/` | Light/dark with the wave turn, neutral colour tokens, Tailwind 3 shim |
| `tools/` | `analyze.mjs` (read a project), `install.mjs` (install and wire), `check.mjs` (test a page) |
| `examples/demo/` | A Next.js page using everything |

## Licences

This repo's own code is MIT. `kit/glass` is [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass) (MIT, copyright its authors) and keeps its own licence; it needs `@ui-sdk/react` and `@ui-sdk/core` (Apache-2.0) from npm. Details in `THIRD_PARTY_NOTICES.md`.

Effects are checked for reduced motion, but not on every browser or phone: test on yours.
