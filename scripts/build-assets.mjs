#!/usr/bin/env node
/**
 * Generates static assets from src/content/resume.ts using your installed Chrome:
 *   public/Aniket-Mehendale-Resume.pdf   – phone-free, one-page résumé
 *   public/og.png                        – 1200×630 link preview (LinkedIn, Slack, X…)
 *   public/apple-touch-icon.png          – 180×180 home-screen icon
 *
 * Run:  npm run assets      (re-run whenever you edit resume.ts)
 */
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pub = (f) => resolve(root, 'public', f);
const c = await import(pathToFileURL(resolve(root, 'src/content/resume.ts')).href);
const { profile, skills, skillGroups, experience, projects, education } = c;

// Inline the Geist fonts so the page renders identically everywhere.
const font = (pkg, file) =>
  `data:font/woff2;base64,${readFileSync(resolve(root, 'node_modules/@fontsource-variable', pkg, 'files', file)).toString('base64')}`;
const FONTS = `
@font-face{font-family:'Geist';font-weight:100 900;src:url(${font('geist', 'geist-latin-wght-normal.woff2')}) format('woff2');}
@font-face{font-family:'Geist Mono';font-weight:100 900;src:url(${font('geist-mono', 'geist-mono-latin-wght-normal.woff2')}) format('woff2');}`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const host = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

/* ------------------------------ Résumé PDF ------------------------------ */
const skillLine = (ids) => skills.filter((s) => ids.includes(s.group)).map((s) => esc(s.name)).join(', ');
const resumeHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
${FONTS}
@page { size: A4; margin: 14mm 15mm 12mm; }
* { box-sizing: border-box; }
body { margin:0; font-family:'Geist',sans-serif; font-size:9.6pt; line-height:1.42; color:#0c0e12; }
a { color: inherit; text-decoration: none; }
h1 { margin:0; font-size:22pt; font-weight:600; letter-spacing:-0.03em; line-height:1; }
.brand { font-family:'Geist Mono',monospace; font-size:8.5pt; color:#2b3bff; float:right; margin-top:4pt; }
.contact { margin:6pt 0 0; font-family:'Geist Mono',monospace; font-size:8pt; color:#4b515c; letter-spacing:0.01em; }
.contact span + span::before { content:'  ·  '; color:#8b909a; }
h2 { margin:13pt 0 5pt; padding-bottom:3pt; border-bottom:0.8pt solid #0c0e12; font-family:'Geist Mono',monospace; font-size:8pt; font-weight:500; letter-spacing:0.12em; text-transform:uppercase; }
p { margin:0; }
ul { margin:3pt 0 0; padding-left:11pt; }
li { margin:1.2pt 0; }
li::marker { color:#2b3bff; }
.row { display:flex; justify-content:space-between; align-items:baseline; gap:12pt; margin-top:7pt; }
.row:first-of-type { margin-top: 0; }
.role { font-weight:600; font-size:10pt; }
.org { color:#4b515c; }
.date { font-family:'Geist Mono',monospace; font-size:8pt; color:#4b515c; white-space:nowrap; }
.skills div { margin:1.5pt 0; }
.skills b { font-weight:600; display:inline-block; min-width:92pt; }
.proj { margin-top:6pt; }
.proj:first-of-type { margin-top:0; }
</style></head><body>
<span class="brand">am://</span>
<h1>${esc(profile.name)}</h1>
<p class="contact">
  <span>${esc(profile.location)}</span>
  <span><a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></span>
  <span><a href="${esc(profile.links.linkedin)}">${esc(host(profile.links.linkedin))}</a></span>
  <span><a href="${esc(profile.links.github)}">${esc(host(profile.links.github))}</a></span>
  <span><a href="${esc(profile.site)}">${esc(host(profile.site))}</a></span>
</p>

<h2>Summary</h2>
<p>${esc(profile.summary)}</p>

<h2>Skills</h2>
<div class="skills">
  <div><b>Frontend</b> ${skillLine(['frontend'])}</div>
  <div><b>Backend</b> ${skillLine(['backend'])}</div>
  <div><b>Tools &amp; Platforms</b> ${skillLine(['cloud', 'practice'])}</div>
</div>

<h2>Work Experience</h2>
${experience.map((r) => `
<div class="row"><div><span class="role">${esc(r.role.replace(' · ', ' | '))}</span> <span class="org">— ${esc(r.company)}</span></div><span class="date">${esc(r.start)} – ${esc(r.end)}</span></div>
<ul>${r.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`).join('')}

<h2>Projects</h2>
${projects.map((p) => `
<div class="proj"><span class="role">${esc(p.name)}</span>
<ul>${p.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></div>`).join('')}

<h2>Education</h2>
<div class="row"><div><span class="role">${esc(education.school)}</span> <span class="org">— ${esc(education.degree)}</span></div><span class="date">${esc(education.year)}</span></div>
</body></html>`;

/* -------------------------------- OG image ------------------------------- */
const ticks = Array.from({ length: 120 }, (_, i) => {
  const major = i % 10 === 0;
  return `<line x1="500" y1="${500 - (major ? 436 : 454)}" x2="500" y2="32" transform="rotate(${i * 3} 500 500)" stroke="${major ? '#5d636d' : 'rgba(236,238,241,.16)'}" stroke-width="${major ? 2 : 1.4}"/>`;
}).join('');
const arcLen = 2 * Math.PI * 480;
const ogHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
${FONTS}
html,body{margin:0;width:1200px;height:630px;background:#07080a;color:#eceef1;font-family:'Geist',sans-serif;overflow:hidden}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(236,238,241,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(236,238,241,.05) 1px,transparent 1px);background-size:60px 60px}
.glow{position:absolute;inset:0;background:radial-gradient(circle 420px at 820px 300px,rgba(200,255,46,.12),transparent 70%)}
svg{position:absolute;right:-120px;top:-110px;width:850px;height:850px}
.wrap{position:absolute;inset:0;padding:56px 64px;display:flex;flex-direction:column;justify-content:space-between}
.top,.bot{display:flex;justify-content:space-between;font-family:'Geist Mono',monospace;font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:#a3a9b3}
.logo{font-family:'Geist',sans-serif;font-weight:650;font-size:30px;letter-spacing:-.03em;text-transform:none;color:#eceef1}
.a{color:#c8ff2e}
h1{margin:0;font-size:118px;line-height:.86;font-weight:620;letter-spacing:-.055em;text-transform:uppercase}
p{margin:22px 0 0;font-size:28px;color:#a3a9b3;letter-spacing:-.01em}
p b{color:#eceef1;font-weight:560}
</style></head><body>
<div class="grid"></div><div class="glow"></div>
<svg viewBox="0 0 1000 1000"><circle cx="500" cy="500" r="480" fill="none" stroke="rgba(236,238,241,.16)" stroke-width="1.5"/>${ticks}
<circle cx="500" cy="500" r="480" fill="none" stroke="#c8ff2e" stroke-width="4" stroke-linecap="round" stroke-dasharray="${arcLen}" stroke-dashoffset="${arcLen * 0.25}" transform="rotate(-90 500 500)"/>
<circle cx="20" cy="500" r="11" fill="#c8ff2e"/><circle cx="20" cy="500" r="24" fill="rgba(200,255,46,.14)" stroke="rgba(200,255,46,.35)"/></svg>
<div class="wrap">
  <div class="top"><span class="logo">am<span class="a">://</span></span><span>Pune, IN · ${esc(profile.yearsLabel)} yrs</span></div>
  <div><h1>Aniket<br>Mehendale</h1><p><b>Full-circle software engineer.</b> Java · Spring Boot · React · Angular · Vue</p></div>
  <div class="bot"><span><span class="a">●</span> ${esc(profile.title)} · ${esc(profile.company)}</span><span>${esc(host(profile.site))}</span></div>
</div></body></html>`;

/* ------------------------------ Touch icon ------------------------------- */
const iconHtml = `<!doctype html><html><body style="margin:0;background:#07080a">${readFileSync(pub('favicon.svg'), 'utf8').replace('<svg ', '<svg width="180" height="180" ')}</body></html>`;

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();

await page.setContent(resumeHtml, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: pub(profile.resumePdf), format: 'A4', printBackground: true, preferCSSPageSize: true });
const pages = await page.evaluate(() => Math.ceil(document.body.scrollHeight / (297 * 3.78 - 26 * 3.78)));
console.log(`✓ ${profile.resumePdf} (≈${pages} page)`);

await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(ogHtml, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: pub('og.png') });
console.log('✓ og.png');

await page.setViewportSize({ width: 180, height: 180 });
await page.setContent(iconHtml, { waitUntil: 'load' });
await page.screenshot({ path: pub('apple-touch-icon.png'), omitBackground: false });
console.log('✓ apple-touch-icon.png');

await browser.close();
