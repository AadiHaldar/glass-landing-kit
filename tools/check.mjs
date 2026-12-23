#!/usr/bin/env node
// Checks a running page the way the checklist asks.
//
//   node tools/check.mjs <url> [--out check-shots]
//
// Desktop (1440) and phone (390): screenshots down the page, horizontal overflow, console and page errors, failed
// requests, images without alt, controls without a name, heading count; then a reduced-motion pass for text that
// stays invisible. Exits 1 if anything fails. Needs Playwright: npm i -D playwright (uses your installed Chrome,
// or run `npx playwright install chromium`).

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const url = args.find((a) => /^https?:/.test(a));
const out = args.includes('--out') ? args[args.indexOf('--out') + 1] : 'check-shots';
if (!url) { console.error('Usage: node tools/check.mjs <url> [--out folder]'); process.exit(2); }

let chromium;
try { ({ chromium } = await import('playwright')); } catch { console.error('Playwright is not installed: npm i -D playwright'); process.exit(2); }
const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
fs.mkdirSync(out, { recursive: true });

const fails = [];
const slug = new URL(url).pathname.replace(/\W+/g, '-').replace(/^-|-$/g, '') || 'home';

async function open(opts) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`page error: ${e.message.slice(0, 160)}`));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push(`console: ${m.text().slice(0, 160)}`); });
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  await page.waitForTimeout(2500);
  return { ctx, page, errors };
}

async function scrollThrough(page, each) {
  const [h, vh] = await page.evaluate(() => [document.documentElement.scrollHeight, innerHeight]);
  for (let y = 0, i = 0; y < h && i < 40; y += Math.round(vh * 0.85), i++) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(700);
    if (each) await each(i);
  }
}

for (const [name, opts] of [['desktop', { viewport: { width: 1440, height: 900 } }], ['phone', { viewport: { width: 390, height: 844 }, hasTouch: true }]]) {
  const { ctx, page, errors } = await open(opts);
  await scrollThrough(page, (i) => page.screenshot({ path: path.join(out, `${slug}-${name}-${String(i).padStart(2, '0')}.png`) }));
  const r = await page.evaluate(() => {
    const named = (e) => (e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.textContent || e.getAttribute('title') || '').trim() || (e.id && document.querySelector(`label[for="${CSS.escape(e.id)}"]`)) || e.closest('label');
    const hidden = (e) => e.closest('[aria-hidden="true"],[hidden],[inert]');
    return {
      overflow: document.documentElement.scrollWidth - innerWidth,
      noAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
      unnamed: [...document.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea,[role=slider],[role=switch],[role=checkbox]')].filter((e) => !hidden(e) && e.tabIndex >= 0 && !named(e)).map((e) => e.outerHTML.slice(0, 90)),
      h1: document.querySelectorAll('h1').length,
    };
  });
  if (r.overflow > 1) fails.push(`${name}: page scrolls sideways by ${r.overflow}px`);
  if (r.noAlt) fails.push(`${name}: ${r.noAlt} image(s) without alt`);
  if (r.unnamed.length) fails.push(`${name}: ${r.unnamed.length} control(s) without a name, e.g. ${r.unnamed[0]}`);
  if (r.h1 !== 1) fails.push(`${name}: ${r.h1} h1 headings (want 1)`);
  for (const e of new Set(errors)) fails.push(`${name}: ${e}`);
  await ctx.close();
}

{
  const { ctx, page } = await open({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await scrollThrough(page);
  const faded = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,p,li,[class*="gl-sw__w"]')]
    .filter((e) => { if (e.closest('[aria-hidden="true"],[hidden]') || !e.textContent.trim() || !e.getClientRects().length) return false; for (let n = e; n; n = n.parentElement) if (+getComputedStyle(n).opacity < 0.1) return true; return false; })
    .slice(0, 5).map((e) => e.textContent.trim().slice(0, 50)));
  if (faded.length) fails.push(`reduced motion: text still invisible, e.g. "${faded[0]}"`);
  await ctx.close();
}

await browser.close();
console.log(`Screenshots in ${out}/ (look at them: these checks cannot judge design).`);
if (fails.length) { console.log(`\n${fails.length} problem(s):\n${fails.map((f) => `  - ${f}`).join('\n')}`); process.exit(1); }
console.log('All automatic checks passed.');
