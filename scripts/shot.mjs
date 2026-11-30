#!/usr/bin/env node
/**
 * Screenshot helper (uses your installed Google Chrome via playwright-core).
 *
 *   node scripts/shot.mjs --url http://localhost:5173 --out shots/home \
 *     --width 1440 --height 900 --theme dark --at "0,#about,#about+1400,#stack" [--mobile] [--reduced] [--boot] [--wait 900]
 *
 * --at  comma list of scroll positions: a pixel number, '#id', or '#id+offset' / '#id-offset'.
 *       Scrolls there in small steps (so ScrollTriggers fire), waits, and saves <out>-<n>.png.
 * --boot   keep the boot overlay (default: skipped)
 * --hover  CSS selector to hover before each capture (optional)
 * Console errors / page errors are printed at the end; exit code 2 if any.
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const args = process.argv.slice(2);
const get = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d; };
const has = (k) => args.includes(`--${k}`);

const url = get('url', 'http://localhost:5173');
const out = get('out', 'shots/shot');
const width = Number(get('width', has('mobile') ? 390 : 1440));
const height = Number(get('height', has('mobile') ? 844 : 900));
const theme = get('theme', 'dark');
const wait = Number(get('wait', 900));
const at = get('at', '0').split(',').map((s) => s.trim()).filter(Boolean);
const hover = get('hover', '');

mkdirSync(dirname(out), { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const ctx = await browser.newContext({
  viewport: { width, height },
  deviceScaleFactor: 1,
  colorScheme: theme === 'light' ? 'light' : 'dark',
  reducedMotion: has('reduced') ? 'reduce' : 'no-preference',
  isMobile: has('mobile'),
  hasTouch: has('mobile'),
});
await ctx.addInitScript(([t, boot]) => {
  try {
    localStorage.setItem('am-theme', t);
    if (!boot) sessionStorage.setItem('am-booted', '1');
  } catch {}
}, [theme, has('boot')]);

const page = await ctx.newPage();
const problems = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(`[console.${m.type()}] ${m.text()}`); });
page.on('pageerror', (e) => problems.push(`[pageerror] ${e.message}`));

await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(has('boot') ? 300 : 1600);

let n = 0;
for (const pos of at) {
  const y = await page.evaluate((p) => {
    if (/^-?\d+$/.test(p)) return Number(p);
    const m = p.match(/^(#[\w-]+)([+-]\d+)?$/);
    const el = m && document.querySelector(m[1]);
    if (!el) return 0;
    return el.getBoundingClientRect().top + window.scrollY + (m[2] ? Number(m[2]) : 0);
  }, pos);
  await page.evaluate(async (target) => {
    const start = window.scrollY;
    const steps = Math.max(1, Math.ceil(Math.abs(target - start) / 140));
    for (let i = 1; i <= steps; i++) {
      window.scrollTo(0, start + ((target - start) * i) / steps);
      await new Promise((r) => requestAnimationFrame(() => r()));
    }
  }, y);
  if (hover) { try { await page.hover(hover, { timeout: 1500 }); } catch {} }
  await page.waitForTimeout(wait);
  n += 1;
  const file = at.length === 1 ? `${out}.png` : `${out}-${n}.png`;
  await page.screenshot({ path: file });
  console.log(`saved ${file}  (scrollY=${Math.round(await page.evaluate(() => window.scrollY))}, at=${pos})`);
}

await browser.close();
if (problems.length) {
  console.log('\n--- console problems ---\n' + [...new Set(problems)].join('\n'));
  process.exitCode = 2;
} else {
  console.log('no console errors');
}
