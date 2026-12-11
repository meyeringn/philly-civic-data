// The committed data must pass every check, match the manifest, and match the generated files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { DATASETS } from '../scripts/catalog.mjs';
import { parseCSV, validate, sha256 } from '../scripts/lib.mjs';

const ROOT = new URL('../', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('data/manifest.json', ROOT), 'utf8'));

for (const d of DATASETS) {
  test(`${d.name}: file passes its checks and matches the manifest`, () => {
    const path = new URL(d.file, ROOT);
    assert.ok(existsSync(path), `${d.file} is missing; run npm run sync`);
    const text = readFileSync(path, 'utf8');
    assert.deepEqual(validate(d, parseCSV(text)), []);
    const m = manifest.datasets[d.name];
    assert.ok(m, 'no manifest entry');
    assert.equal(m.sha256, sha256(text), 'file changed without a sync; run npm run sync');
    assert.equal(m.rows, parseCSV(text).rows.length);
  });
}

test('catalog: every dataset and column is described, with a license and an https source', () => {
  const names = new Set();
  for (const d of DATASETS) {
    assert.ok(!names.has(d.name), `duplicate dataset ${d.name}`); names.add(d.name);
    for (const k of ['title', 'description', 'credit', 'updates']) assert.ok(d[k], `${d.name} has no ${k}`);
    assert.match(d.source, /^https:\/\//);
    assert.match(d.license.path, /^https:\/\//);
    for (const k of d.primaryKey) assert.ok(d.fields.some((f) => f.name === k), `${d.name} key ${k} is not a column`);
    for (const f of d.fields) assert.ok(f.description && f.description.length > 10, `${d.name}.${f.name} needs a description`);
  }
});

test('copy rules: identity-first language and no em dashes in anything people read', () => {
  const text = JSON.stringify(DATASETS) + readFileSync(new URL('index.html', ROOT), 'utf8') + readFileSync(new URL('README.md', ROOT), 'utf8');
  assert.doesNotMatch(text.replace(/Mayor's Commission on People with Disabilities|Office for People with Disabilities/g, ''), /people with disabilities/i);
  assert.doesNotMatch(text, /—/);
});

test('generated files are up to date', () => {
  execFileSync(process.execPath, [new URL('scripts/build.mjs', ROOT).pathname, '--check'], { stdio: 'pipe' });
});
