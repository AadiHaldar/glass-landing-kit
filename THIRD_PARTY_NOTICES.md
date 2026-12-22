# Third-party notices

## Liquid Glass UI (bundled in `kit/glass/`)

The glass components (buttons, cards, tabs, menus, popovers, dialogs, accordions, selects, search, date reel, slide to
confirm, badges, switches, sliders, checkboxes, toasts and the WebGL engine behind them) are **Liquid Glass UI**,
copied unchanged from <https://github.com/bilalgursen/liquid-glass> (`src/components/liquid-glass`). Docs and live demos:
<https://liquidglass.onemorethink.dev>. Two files (`glass-wave-model.ts`, `glass-wave-renderer.ts`) additionally carry
their own MIT header, "Copyright (c) 2026 Jakub Antalik", which is kept in those files.

Do not edit the files in `kit/glass/`: the upstream project asks that they are used as they are, and updating them
means re-copying from upstream. Customise through the documented props, `className` and `--glass-tint`.

Licence of Liquid Glass UI, as published in its repository:

    MIT License
    
    Copyright (c) 2026 Bilal Abdullah Gürşen
    
    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:
    
    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.
    
    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.

## `@ui-sdk/react` and `@ui-sdk/core` (npm dependency, not bundled)

The glass components build on `@ui-sdk/react` (Apache-2.0, <https://github.com/vercel-labs/ui>). It is installed from npm
by `tools/install.mjs`; its licence ships inside the package.

## Other npm dependencies (not bundled)

`motion` (MIT), `lucide-react` (ISC), `zustand` (MIT), `clsx` (MIT), `tailwind-merge` (MIT) and
`class-variance-authority` (Apache-2.0) are installed from npm.

## Ideas credited

The "Built for ___" word wheel follows the way Watermelon UI's hero swaps words (rise out of a blur). The code here is
written independently.
