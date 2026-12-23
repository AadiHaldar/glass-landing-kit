// Shared by analyze.mjs and install.mjs: find the project's brand colours and guess its domain. Reads only.
import fs from 'node:fs';
import path from 'node:path';

const SKIP = new Set(['node_modules', 'dist', 'build', 'out', 'coverage', 'glass-kit', 'liquid-glass']);

export function walk(dir, depth = 0, out = []) {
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

const asColour = (v) => {
  const s = v.trim();
  if (/^#[0-9a-f]{3,8}$/i.test(s) || /^(rgb|hsl|oklch|oklab)a?\([^()]*\)$/i.test(s)) return s;
  if (/^[\d.]+(deg)? [\d.]+% [\d.]+%$/.test(s)) return `hsl(${s})`; // shadcn style triplet
  return null;
};

/** Only the light-theme values: the first definition of each variable wins (:root comes before .dark). */
export function brandColours(root) {
  const vars = new Map();
  for (const f of walk(root).filter((p) => /\.(css|scss)$/.test(p))) {
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g)) {
      const c = asColour(m[2]);
      if (c && !m[1].startsWith('--gl-') && !vars.has(m[1])) vars.set(m[1], c);
    }
  }
  const pick = (...names) => {
    for (const n of names) for (const [k, v] of vars) if (new RegExp(`^--(color-|brand-|clr-)?${n}(-color|-500|-600)?$`, 'i').test(k)) return { from: k, value: v };
    return null;
  };
  const out = {
    '--gl-accent': pick('primary', 'brand', 'accent'),
    '--gl-accent-2': pick('secondary', 'accent'),
    '--gl-ink': pick('foreground', 'ink', 'text'),
    '--gl-paper': pick('background', 'paper', 'bg'),
  };
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v));
}

export const DOMAINS = {
  saas: /\b(saas|dashboard|api|integrations?|workspace|subscription|developers?)\b/gi,
  commerce: /\b(shop|store|cart|checkout|products?|shipping|orders?)\b/gi,
  restaurant: /\b(restaurant|menu|reservations?|chef|dishes|cafe|dining)\b/gi,
  health: /\b(clinic|patients?|doctors?|appointments?|health|hospital|therapy)\b/gi,
  education: /\b(courses?|students?|lessons?|curriculum|cohort|bootcamp|learning)\b/gi,
  agency: /\b(agency|studio|portfolio|case stud(y|ies)|clients|our work)\b/gi,
  finance: /\b(bank|loans?|invest(ing|ment)?|savings|payments?|insurance|fintech)\b/gi,
  realestate: /\b(property|properties|listings?|apartments?|mortgage|rentals?|realty)\b/gi,
};

/** A guess from the words in the project's pages and README; null when the evidence is thin. */
export function guessDomain(root) {
  const text = walk(root)
    .filter((p) => /(\.(tsx|jsx|astro|html|md|mdx)|package\.json)$/.test(p) && !/lock/.test(p))
    .slice(0, 80)
    .map((p) => fs.readFileSync(p, 'utf8'))
    .join('\n');
  const scores = Object.entries(DOMAINS).map(([d, re]) => [d, new Set((text.match(re) ?? []).map((s) => s.toLowerCase())).size, (text.match(re) ?? []).length]);
  scores.sort((a, b) => b[1] - a[1] || b[2] - a[2]);
  const [best, kinds, hits] = scores[0];
  return kinds >= 2 && hits >= 3 ? best : null;
}
