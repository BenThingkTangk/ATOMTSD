import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');
const meta = JSON.parse(readFileSync(resolve(root, 'ATOM_DESIGN_SYSTEM_VERSION.json'), 'utf8'));

test('every nav data-target has a matching section id', () => {
  const targets = [...html.matchAll(/data-target="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(targets.length >= 8, 'expected the full nav');
  const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
  for (const t of targets) {
    assert.ok(ids.has(t), `nav target "${t}" has no matching element id`);
  }
});

test('metrics toggle defines 4 metrics for each state', () => {
  for (const state of ['current', 'atom']) {
    const block = html.match(new RegExp(state + ':\\s*\\[([\\s\\S]*?)\\]'));
    assert.ok(block, `metrics state "${state}" not found`);
    const count = (block[1].match(/label:/g) || []).length;
    assert.equal(count, 4, `state "${state}" should render 4 metrics`);
  }
});

test('assistant matches known intents and falls back otherwise', () => {
  // Reconstruct the qaPairs regexes from the source and replicate matching.
  const pairsBlock = html.match(/const qaPairs = \[([\s\S]*?)\];/);
  assert.ok(pairsBlock, 'qaPairs array not found');
  const regexes = [...pairsBlock[1].matchAll(/q:\s*\/(.+?)\/([gimsuy]*),/g)].map(
    (m) => new RegExp(m[1], m[2]),
  );
  assert.ok(regexes.length >= 6, 'expected multiple intent patterns');

  const match = (q) => regexes.some((re) => re.test(q));
  assert.ok(match('what does this mean for an advisor?'), 'advisor intent should match');
  assert.ok(match('tell me about the dynamic matrix'), 'matrix intent should match');
  assert.ok(match('how does atlas work?'), 'atlas intent should match');
  assert.ok(!match('completely unrelated xyzzy question'), 'nonsense should fall through to default');

  assert.ok(
    /return "ATOM for Pathfinder is an embedded agentic AI layer/.test(html),
    'default fallback answer must exist',
  );
});

test('external links open safely with rel="noopener"', () => {
  const blanks = [...html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)].map((m) => m[0]);
  for (const a of blanks) {
    assert.ok(/rel="[^"]*noopener/.test(a), `link missing rel=noopener: ${a}`);
  }
});

test('version metadata is consistent across json, meta tag, and window global', () => {
  assert.equal(meta.version, '2.2.2');
  assert.ok(
    new RegExp(`name="atom-design-system"[^>]*content="${meta.version}"`).test(html),
    'meta tag version must match ATOM_DESIGN_SYSTEM_VERSION.json',
  );
  assert.ok(html.includes('ATOM_DESIGN_SYSTEM_VERSION'), 'window global must be present');
  assert.ok(html.includes(meta.sourceRef), `source ref ${meta.sourceRef} must appear in-page`);
});

test('dark-first canonical identity is present, legacy colors are gone', () => {
  assert.match(html, /data-theme="dark"/);
  assert.match(html, /data-product="atom-core"/);
  assert.ok(html.toLowerCase().includes('#050607'), 'base surface #050607 present');
  assert.ok(html.toLowerCase().includes('#00f0df'), 'canonical teal present');
  for (const banned of ['#2563eb', '#06b6d4']) {
    assert.ok(!html.toLowerCase().includes(banned), `legacy color ${banned} must be removed`);
  }
});

test('endorsement and single h1 are correct', () => {
  assert.ok(html.includes('ATOM, a Nirmata Holdings company'), 'endorsement string present');
  const h1s = (html.match(/<h1\b/g) || []).length;
  assert.equal(h1s, 1, 'exactly one h1');
});
