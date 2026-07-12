#!/usr/bin/env node
/*
 * ATOM brand-drift guard.
 * Fails (exit 1) if index.html drifts from the canonical ATOM + Nirmata Holdings
 * Brand Design Standard v2.2.2. Zero dependencies — runs in any Node.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');
const meta = JSON.parse(readFileSync(resolve(root, 'ATOM_DESIGN_SYSTEM_VERSION.json'), 'utf8'));

const errors = [];
const lc = html.toLowerCase();

function must(cond, msg) {
  if (!cond) errors.push(msg);
}

// --- Identity: canonical teal single-source ---
must(lc.includes('#00f0df'), 'Canonical teal #00F0DF is missing.');
must(meta.identity?.accent?.toUpperCase() === '#00F0DF', 'Version metadata accent must be #00F0DF.');

// --- Dark-first base surface ---
must(lc.includes('#050607'), 'Dark base surface #050607 is missing.');
must(/data-theme=["']dark["']/.test(html), 'Root must default to data-theme="dark".');
must(/data-product=["']atom-core["']/.test(html), 'Root must set data-product="atom-core" (single-source teal).');

// --- Endorsement ---
must(html.includes('ATOM, a Nirmata Holdings company'), 'Endorsement "ATOM, a Nirmata Holdings company" is missing.');

// --- Version metadata mirrored in-page ---
must(new RegExp(`name=["']atom-design-system["'][^>]*content=["']${meta.version}["']`).test(html),
  `<meta name="atom-design-system"> must match version ${meta.version}.`);
must(html.includes('ATOM_DESIGN_SYSTEM_VERSION'), 'window.ATOM_DESIGN_SYSTEM_VERSION is missing.');

// --- Prohibited: off-canonical teals/blues from the old design ---
for (const banned of ['#2563eb', '#06b6d4', '#00c8c8', '#3b82f6', '#0ea5e9']) {
  must(!lc.includes(banned), `Off-canonical color ${banned} must not appear (rainbow/legacy drift).`);
}

// --- Prohibited: grid background ---
must(!/background[^;]*repeating-linear-gradient/i.test(html) &&
     !/linear-gradient\([^)]*\)\s*,\s*linear-gradient\([^)]*\)\s*[^;]*background-size/i.test(html),
  'Grid background pattern detected — prohibited.');

// --- Prohibited: gradient button fills ---
const btnGradient = /\.btn-primary\s*\{[^}]*background:[^;}]*gradient/i.test(html);
must(!btnGradient, 'Primary button must use a solid accent fill, not a gradient.');

// --- Prohibited: blue-purple gradient wallpaper on body/hero ---
const wallpaper = /(body|\.hero)[^{]*\{[^}]*linear-gradient[^}]*(#7c3aed|#8b5cf6|purple|blue)/i.test(html);
must(!wallpaper, 'Blue-purple gradient wallpaper detected — prohibited.');

// --- External links must be safe ---
const targetBlankNoRel = /target=["']_blank["'](?![^>]*rel=)/i.test(html);
must(!targetBlankNoRel, 'target="_blank" links must include rel="noopener".');

if (errors.length) {
  console.error('Brand drift detected:\n' + errors.map((e) => '  ✗ ' + e).join('\n'));
  process.exit(1);
}
console.log(`Brand guard OK — ATOM design system v${meta.version} (ref ${meta.sourceRef}).`);
