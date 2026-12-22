# Glass Landing Kit: rules for Claude

When asked to build or improve a landing page in any project:

1. Read `skills/landing-builder/SKILL.md` and follow it.
2. First run `node tools/analyze.mjs <project>` and read the project's own files. Do this before writing any code, every time.
3. Install the kit with `node tools/install.mjs <project>`; use the glass components for every control; never re-implement them and never edit `kit/glass`.
4. Use the moving effects from `kit/motion` where they fit, and add at least one new effect of your own following `references/effects.md`.
5. Verify with the checklist, and report what you could not test.

Other rules: no Claude co-author or attribution lines in commits or PRs; never commit secrets or `.env` files; keep `THIRD_PARTY_NOTICES.md` accurate when bundling anything new.
