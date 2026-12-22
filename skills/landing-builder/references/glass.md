# Glass components (Liquid Glass UI)

Bundled in `kit/glass` (MIT, see `THIRD_PARTY_NOTICES.md`). Import from `@/components/glass-kit/glass`; the small controls come from `.../glass/controls/<Name>`. Full per-component docs: upstream `references/components.md` (the liquid-glass skill) or https://liquidglass.onemorethink.dev .

| Need | Component |
|---|---|
| Primary and secondary actions | `GlassButton` (`material="tinted"` + a `bg-*` class for colour; `asChild` for links) |
| An action that takes time (save, deploy, send) | `GlassActionButton` with `pendingLabel` / `successLabel`, return the promise |
| A deliberate, hard-to-trigger action | `GlassSlideToConfirm` |
| Related actions in one body | `GlassButtonGroup` + `GlassButtonGroupItem` |
| Switching views | `GlassTabs` (travelling lens) |
| A status or "New" label | `GlassBadge` |
| A small panel over colour or motion | `GlassCard` |
| FAQ and details | `GlassAccordion` (`variant="tiles"`) |
| Text field, search | `GlassInput`, `GlassSearch` |
| Pick one of a list | `GlassSelect`; dates: `GlassDateReel` |
| On/off, tick, range | `Switch`, `Checkbox`, `RangeSlider` (controls/) |
| Menus and popovers | `GlassMenu`, `GlassDropdownMenu`, `GlassPopover` |
| Confirmation, alerts | `GlassDialog` (`alert` for confirm-or-cancel) |
| Messages | `GlassToaster` once near the root |

## Rules

1. **Install, never re-implement.** If you catch yourself writing a `<button>` with a blur and a border, stop and use the component.
2. **Glass needs something behind it.** On a plain white page it just looks like a pill. Put it over colour, an image, the aurora, or a gradient tile.
3. **Sizes.** Controls in one row share a height (40 px compact, 48 px roomy) and sit 8 px apart (12 px in a form).
4. **One glass layer per area.** Do not nest glass in glass.
5. **Colour** comes from `material="tinted"` with a `bg-*` class; text colour from `text-*`. Keep contrast readable (4.5:1) and test it in both themes.
6. **Theme turn.** Light/dark uses `useThemeStore` + `turnTheme(controlElement)` from `glass-kit/theme`.
7. **Tailwind 3 projects** import `styles/tailwind3-glass-shim.css` once; Tailwind 4 does not.
8. Never edit files under `glass/`. To update, re-copy from this repo.
