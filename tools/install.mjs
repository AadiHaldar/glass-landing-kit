#!/usr/bin/env node
// Copies the kit into a project and installs what it needs.
//
//   node tools/install.mjs <project-dir> [--no-install] [--force] [--dry]
//
// Result: <project>/components/glass-kit/{glass,motion,theme,styles}. Nothing else in the project is edited: the script
// prints the few lines to add (CSS imports, the JS flag, the alias) so a person or Claude can put them in the right
// places after reading the project (see skills/landing-builder/SKILL.md, Step 2).

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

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
console.log(`
Now wire it (read the project first, then add these in the right places):

1. CSS, once, in the global stylesheet (after Tailwind):
     @import "${srcDir ? '../' : '../'}components/glass-kit/styles/tokens.css";   /* then edit the --gl-* values to the project's palette */
     @import "${srcDir ? '../' : '../'}components/glass-kit/motion/motion.css";${tw3 ? `
     @import "../components/glass-kit/styles/tailwind3-glass-shim.css";   /* Tailwind v3 only */` : ''}
   (Adjust the relative path to where that stylesheet lives, or import the files from the root layout instead.)
2. Root layout, inside <head>: <script dangerouslySetInnerHTML={{ __html: JS_FLAG }} />   (JS_FLAG is exported by ${base}/motion)
3. Imports in your own code:
     import { GlassButton, GlassCard, GlassTabs } from '${base}/glass'
     import { AuroraBackground, ExplodeScroll, ScrollWords } from '${base}/motion'
4. Alias: "@/*" must point at the folder that holds components/ (tsconfig.json paths).${tw3 ? '' : '\n   Tailwind v4: do not import the shim.'}
Do not edit files in ${base}/glass: re-copy from the repo to update them.`);
