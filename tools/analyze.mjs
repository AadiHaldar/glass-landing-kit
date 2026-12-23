#!/usr/bin/env node
// Step 0 of every landing-page task: read the project before touching it.
//
//   node tools/analyze.mjs <project-dir> [--json]
//
// Prints what the project already is (framework, router, React and Tailwind versions, import alias, fonts, colours,
// icon and animation libraries, component folders, brand assets, whether this kit is already installed) and what the
// kit still needs. Reads files only; never writes anything.

import fs from 'node:fs';
import path from 'node:path';
import { brandColours, guessDomain } from './brand.mjs';

const args = process.argv.slice(2);
const root = path.resolve(args.find((a) => !a.startsWith('--')) ?? '.');
const asJson = args.includes('--json');

const read = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } };
const exists = (p) => fs.existsSync(p);
const SKIP = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'out', '.turbo', '.vercel', 'coverage']);

function walk(dir, depth = 0, out = []) {
  if (depth > 6) return out;
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (SKIP.has(e.name) || e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, depth + 1, out); else out.push(p);
  }
  return out;
}

if (!exists(root)) { console.error(`No such folder: ${root}`); process.exit(1); }
const pkg = JSON.parse(read(path.join(root, 'package.json')) ?? '{}');
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
const ver = (n) => deps[n] ?? null;
const major = (v) => (v ? Number(String(v).replace(/[^\d.]/g, '').split('.')[0]) : null);
const files = walk(root);
const rel = (p) => path.relative(root, p).split(path.sep).join('/');

// framework and router
let framework = 'unknown';
if (ver('next')) framework = 'next';
else if (ver('astro')) framework = 'astro';
else if (ver('vite')) framework = 'vite';
else if (ver('react-scripts')) framework = 'cra';
else if (ver('@remix-run/react')) framework = 'remix';
const srcDir = exists(path.join(root, 'src')) ? 'src' : '';
const appDir = ['app', 'src/app'].find((d) => exists(path.join(root, d)));
const pagesDir = ['pages', 'src/pages'].find((d) => exists(path.join(root, d)));
const router = framework === 'next' ? (appDir ? 'app' : pagesDir ? 'pages' : 'unknown') : null;

// import alias
let alias = null;
for (const f of ['tsconfig.json', 'jsconfig.json']) {
  const t = read(path.join(root, f));
  const m = t && t.match(/"@\/\*"\s*:\s*\[\s*"([^"]+)"/);
  if (m) { alias = { from: '@/*', to: m[1] }; break; }
}

// tailwind
const twConfig = ['tailwind.config.js', 'tailwind.config.ts', 'tailwind.config.cjs', 'tailwind.config.mjs'].find((f) => exists(path.join(root, f)));
const cssFiles = files.filter((f) => /\.(css|scss)$/.test(f));
const globalCss = cssFiles.find((f) => /(^|\/)(globals?|index|app|main|styles?)\.css$/.test(rel(f))) ?? cssFiles[0] ?? null;
const globalText = globalCss ? read(globalCss) ?? '' : '';
const twMajor = major(ver('tailwindcss')) ?? (ver('@tailwindcss/postcss') || ver('@tailwindcss/vite') ? 4 : null);
const tailwind = { version: ver('tailwindcss'), major: twMajor, config: twConfig ?? null, v4css: /@import\s+["']tailwindcss["']|@theme\b/.test(globalText) };

// fonts
const fonts = new Set();
for (const f of files.filter((p) => /\.(tsx?|jsx?|css|html)$/.test(p))) {
  const t = read(f) ?? '';
  for (const m of t.matchAll(/from ['"]next\/font\/google['"]/g)) { void m; for (const n of t.matchAll(/import\s*\{([^}]+)\}\s*from ['"]next\/font\/google['"]/g)) n[1].split(',').forEach((x) => fonts.add(x.trim())); }
  for (const m of t.matchAll(/font-family\s*:\s*([^;}{]+)/g)) fonts.add(m[1].trim().split(',')[0].replace(/["']/g, ''));
  for (const m of t.matchAll(/fonts\.googleapis\.com\/css2?\?family=([^&"')]+)/g)) fonts.add(decodeURIComponent(m[1]).replace(/\+/g, ' ').split(':')[0]);
}
const fontList = [...fonts].filter((f) => f && !/^(inherit|var\(|ui-|system-ui|sans-serif|serif|monospace)/.test(f)).slice(0, 8);

// colours: CSS custom properties first, then the most used hex values
const vars = [];
const hexCount = new Map();
for (const f of cssFiles) {
  const t = read(f) ?? '';
  for (const m of t.matchAll(/(--[\w-]*(?:color|accent|brand|primary|bg|ink|paper|background|foreground)[\w-]*)\s*:\s*([^;]+);/gi)) vars.push(`${m[1]}: ${m[2].trim()}`);
  for (const m of t.matchAll(/#[0-9a-fA-F]{6}\b/g)) hexCount.set(m[0].toLowerCase(), (hexCount.get(m[0].toLowerCase()) ?? 0) + 1);
}
if (twConfig) for (const m of (read(path.join(root, twConfig)) ?? '').matchAll(/#[0-9a-fA-F]{6}\b/g)) hexCount.set(m[0].toLowerCase(), (hexCount.get(m[0].toLowerCase()) ?? 0) + 1);
const topHex = [...hexCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([h]) => h);

// components, libraries, assets
const compDirs = ['components', 'src/components', 'app/components'].filter((d) => exists(path.join(root, d)));
const comps = files.filter((f) => /\.(tsx|jsx)$/.test(f) && /components?\//.test(rel(f))).map(rel);
const pick = (names) => names.filter((n) => ver(n));
const libs = {
  icons: pick(['lucide-react', '@hugeicons/react', 'react-icons', '@heroicons/react', '@phosphor-icons/react']),
  animation: pick(['motion', 'framer-motion', 'gsap', '@react-spring/web', 'lenis', 'three', '@react-three/fiber']),
  ui: pick(['@radix-ui/react-slot', '@ui-sdk/react', 'class-variance-authority', 'clsx', 'tailwind-merge', 'zustand', '@shadcn/ui']),
};
const assets = files.filter((f) => /(^|\/)public\//.test(rel(f)) && /\.(svg|png|jpe?g|webp|mp4|webm)$/i.test(f)).map(rel).slice(0, 25);
const logos = assets.filter((a) => /logo|mark|brand/i.test(a));
const pages = files.filter((f) => /(^|\/)(page|index)\.(tsx|jsx|astro|html)$/.test(rel(f))).map(rel).slice(0, 12);
const kitInstalled = ['components/glass-kit', 'src/components/glass-kit', 'components/liquid-glass', 'src/components/liquid-glass'].filter((d) => exists(path.join(root, d)));

// what the kit still needs
const needs = [];
if (major(ver('react')) !== null && major(ver('react')) < 19) needs.push(`React ${ver('react')} found: the glass kit expects React 19. Upgrade, or tell the user before continuing.`);
if (!ver('react')) needs.push('No React found: the kit is React only.');
if (!alias) needs.push('No "@/*" import alias: add one to tsconfig.json (paths) or the kit imports will not resolve.');
if (twMajor === null) needs.push('No Tailwind found: the glass kit uses Tailwind classes. Add Tailwind (v3 with the shim, or v4) first.');
if (twMajor === 3) needs.push('Tailwind v3: import kit/styles/tailwind3-glass-shim.css once, after Tailwind.');
for (const n of ['motion', 'lucide-react', 'zustand', '@ui-sdk/react', '@ui-sdk/core']) if (!ver(n)) needs.push(`Install ${n}.`);
if (kitInstalled.length) needs.push(`A glass kit is already at ${kitInstalled.join(', ')}: reuse it, do not copy a second one.`);

const report = {
  root, framework, router, srcDir: srcDir || '.', react: ver('react'), tailwind,
  alias, globalCss: globalCss ? rel(globalCss) : null, fonts: fontList, cssVariables: vars.slice(0, 20), topColours: topHex,
  componentFolders: compDirs, componentCount: comps.length, libs, pages, logos, assetCount: assets.length, kitInstalled, needs,
  brand: brandColours(root), domain: guessDomain(root),
};

if (asJson) { console.log(JSON.stringify(report, null, 2)); process.exit(0); }

const line = (k, v) => console.log(`- **${k}:** ${Array.isArray(v) ? (v.length ? v.join(', ') : 'none') : v ?? 'none'}`);
console.log(`# Project analysis: ${pkg.name ?? path.basename(root)}\n`);
line('Framework', router ? `${framework} (${router} router)` : framework);
line('React', report.react);
line('Tailwind', tailwind.version ? `${tailwind.version}${tailwind.v4css ? ' (v4 CSS)' : ''}${tailwind.config ? `, config ${tailwind.config}` : ''}` : 'not found');
line('Import alias', alias ? `${alias.from} -> ${alias.to}` : 'none');
line('Global CSS', report.globalCss);
line('Fonts', fontList);
line('Colour variables', vars.slice(0, 8));
line('Most used hex colours', topHex);
line('Component folders', compDirs);
line('Components', `${comps.length} files`);
line('Icon libraries', libs.icons);
line('Animation libraries', libs.animation);
line('Other UI libraries', libs.ui);
line('Pages', pages);
line('Logos / brand assets', logos.length ? logos : assets.slice(0, 6));
line('Kit already installed', kitInstalled);
line('Brand tokens the installer will use', Object.entries(report.brand).map(([k, v]) => `${k} = ${v.value} (from ${v.from})`));
line('Domain guess', report.domain ? `${report.domain} (components in domains/${report.domain}; confirm with the user)` : 'unclear: ask the user');
console.log(`\n## The kit still needs\n`);
console.log(needs.length ? needs.map((n) => `- ${n}`).join('\n') : '- Nothing: the project is ready for the kit.');
