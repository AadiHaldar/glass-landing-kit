#!/usr/bin/env node
// Copies the kit into a project and installs what it needs.
//
//   node tools/install.mjs <project-dir> [--no-install] [--no-wire] [--force] [--dry]
//
// Result: <project>/components/glass-kit/{glass,motion,sections,domains,theme,styles}. It then wires the project:
// writes styles/brand.css from the project's colours, adds the CSS imports to the global stylesheet, and adds the
// JS_FLAG script to the Next App Router layout. Each edit is skipped if already there; anything it cannot do safely
// is printed for a person or Claude to do. --no-wire only copies and installs.

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { brandColours, walk } from './brand.mjs';

const args = process.argv.slice(2);
const target = path.resolve(args.find((a) => !a.startsWith('--')) ?? '.');
const flag = (n) => args.includes(`--${n}`);
const here = path.dirname(fileURLToPath(import.meta.url));
const kit = path.resolve(here, '..', 'kit');

if (!fs.existsSync(path.join(target, 'package.json'))) { console.error(`No package.json in ${target}. Run this against a project folder.`); process.exit(1); }

const srcDir = fs.existsSync(path.join(target, 'src')) ? 'src' : '';
const dest = path.join(target, srcDir, 'components', 'glass-kit');
const existing = ['components/glass-kit', 'components/liquid-glass'].map((d) => path.join(target, srcDir, d)).filter((d) => fs.existsSync(d));
if (existing.length && !flag('force')) {
  console.error(`A glass kit is already here:\n  ${existing.join('\n  ')}\nReuse it, or pass --force to overwrite components/glass-kit.`);
  process.exit(2);
}

const count = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(path.join(d, e.name)) : 1), 0);
console.log(`${flag('dry') ? 'Would copy' : 'Copying'} kit (${count(kit)} files) -> ${path.relative(process.cwd(), dest) || dest}`);
if (!flag('dry')) fs.cpSync(kit, dest, { recursive: true, force: true });

const pkg = JSON.parse(fs.readFileSync(path.join(target, 'package.json'), 'utf8'));
const have = { ...pkg.dependencies, ...pkg.devDependencies };
const need = { motion: '^12.0.0', 'lucide-react': 'latest', zustand: '^4.4.2', '@ui-sdk/react': '0.1.0-beta.13', '@ui-sdk/core': '0.1.0-beta.13' };
const missing = Object.entries(need).filter(([n]) => !have[n]).map(([n, v]) => (v === 'latest' ? n : `${n}@${v}`));

const pm = fs.existsSync(path.join(target, 'pnpm-lock.yaml')) ? 'pnpm add' : fs.existsSync(path.join(target, 'yarn.lock')) ? 'yarn add' : 'npm install';
if (missing.length) {
  const cmd = `${pm} ${missing.join(' ')}`;
  if (flag('no-install') || flag('dry')) console.log(`\nInstall: ${cmd}`);
  else { console.log(`\nRunning: ${cmd}`); execSync(cmd, { cwd: target, stdio: 'inherit' }); }
}

const tw3 = (have.tailwindcss ?? '').replace(/[^\d.]/g, '').startsWith('3');
const base = '@/components/glass-kit';
const done = [];
const todo = [];
const dry = flag('dry');
const show = (p) => path.relative(target, p).split(path.sep).join('/');
const write = (p, text, what) => { if (!dry) fs.writeFileSync(p, text); done.push(`${show(p)}: ${what}`); };

if (!flag('no-wire')) {
  const brand = brandColours(target);
  if (!dry) {
    const lines = Object.entries(brand).map(([k, v]) => `  ${k}: ${v.value}; /* from ${v.from} */`);
    fs.writeFileSync(path.join(dest, 'styles', 'brand.css'), `/* Written by the installer from this project's colours. Edit freely. */\n:root {\n${lines.join('\n')}\n}\n`);
  }
  done.push(`styles/brand.css: ${Object.keys(brand).length} brand colour(s)`);

  const css = walk(target).filter((p) => /(^|[\\/])(globals?|index|app|main|styles?)\.css$/.test(p))
    .find((p) => /@tailwind|@import\s+["']tailwindcss/.test(fs.readFileSync(p, 'utf8')));
  if (!css) todo.push('No global stylesheet with Tailwind found: import styles/tokens.css, styles/brand.css, styles/design.css, motion/motion.css and sections/sections.css from the root layout.');
  else {
    const text = fs.readFileSync(css, 'utf8');
    if (text.includes('glass-kit/')) {
      const missing = ['brand.css', 'design.css', 'sections.css'].filter((f) => !text.includes(f));
      if (missing.length) todo.push(`${show(css)} has an older kit setup: add imports for ${missing.join(' and ')} next to the others.`);
      else done.push(`${show(css)}: already imports the kit`);
    }
    else {
      let rel = path.relative(path.dirname(css), dest).split(path.sep).join('/');
      if (!rel.startsWith('.')) rel = `./${rel}`;
      const files = ['styles/tokens.css', 'styles/brand.css', 'styles/design.css', 'motion/motion.css', 'sections/sections.css', ...(tw3 ? ['styles/tailwind3-glass-shim.css'] : [])];
      const imports = files.map((f) => `@import "${rel}/${f}";`).join('\n');
      // @import must come before other rules; Tailwind 4's own import stays first
      const v4 = text.match(/@import\s+["']tailwindcss["'][^;]*;/);
      write(css, v4 ? text.replace(v4[0], `${v4[0]}\n${imports}`) : `${imports}\n${text}`, 'added the kit CSS imports');
    }
  }

  const layout = ['app/layout.tsx', 'app/layout.jsx', 'src/app/layout.tsx', 'src/app/layout.jsx'].map((f) => path.join(target, f)).find((f) => fs.existsSync(f));
  if (!layout) todo.push('No App Router layout found: put JS_FLAG in a <script> in the document <head>.');
  else {
    let text = fs.readFileSync(layout, 'utf8');
    const open = text.match(/<head[^>]*(?<!\/)>/) ?? text.match(/<html[\s\S]*?(?<![=/])>/);
    if (text.includes('JS_FLAG')) done.push(`${show(layout)}: JS_FLAG already there`);
    else if (!open) todo.push(`Add <script dangerouslySetInnerHTML={{ __html: JS_FLAG }} /> to <head> in ${show(layout)}.`);
    else {
      const tag = '<script dangerouslySetInnerHTML={{ __html: JS_FLAG }} />';
      text = text.replace(open[0], open[0].startsWith('<head') ? `${open[0]}\n        ${tag}` : `${open[0]}\n      <head>\n        ${tag}\n      </head>`);
      text = `import { JS_FLAG } from '${base}/motion/jsFlag';\n${text}`;
      if (/^['"]use client['"]/m.test(text)) todo.push(`${show(layout)} is a client component: check the script placement.`);
      else write(layout, text, 'added the JS_FLAG script');
    }
  }

  const twc = ['tailwind.config.js', 'tailwind.config.ts', 'tailwind.config.cjs', 'tailwind.config.mjs'].map((f) => path.join(target, f)).find((f) => fs.existsSync(f));
  if (tw3 && twc) {
    const text = fs.readFileSync(twc, 'utf8');
    const glob = `./${srcDir ? 'src/' : ''}components/**/*.{ts,tsx}`;
    if (text.includes(`${srcDir ? 'src/' : ''}components/`) || text.includes('./src/**')) done.push(`${show(twc)}: already scans components`);
    else if (/content\s*:\s*\[/.test(text)) write(twc, text.replace(/content\s*:\s*\[/, (m) => `${m}'${glob}', `), 'added components to content');
    else todo.push(`Add '${glob}' to the content list in ${show(twc)}.`);
  }

  const ts = path.join(target, 'tsconfig.json');
  if (!fs.existsSync(ts) || !fs.readFileSync(ts, 'utf8').includes('"@/*"')) todo.push('Add the "@/*" path alias to tsconfig.json.');
}

console.log(`\n${dry ? 'Would do' : 'Done'}:\n${done.map((d) => `  - ${d}`).join('\n') || '  - copy only'}`);
if (todo.length) console.log(`\nStill to do by hand:\n${todo.map((d) => `  - ${d}`).join('\n')}`);
console.log(`
Import what you need:
  import { GlassButton, GlassTabs } from '${base}/glass';
  import { AuroraBackground, ScrollWords } from '${base}/motion';
  import { Hero, Pricing, FAQ } from '${base}/sections';
  import { MenuTabs, Reservation } from '${base}/domains/restaurant';
Do not edit files in ${base}/glass: re-copy from the repo to update them.`);
