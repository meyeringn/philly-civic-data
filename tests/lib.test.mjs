import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCSV, toCSV, validate, suspiciousDrop, cbiToCSV, CBI_COLUMNS } from '../scripts/lib.mjs';

const DS = { primaryKey: ['id'], minRows: 1, fields: [
  { name: 'id', type: 'string', required: true },
  { name: 'n', type: 'integer', min: 0, max: 10 },
  { name: 'kind', type: 'string', enum: ['a', 'b'] },
  { name: 'when', type: 'date' },
  { name: 'url', type: 'string', pattern: '^https://' },
] };

test('CSV round trip keeps commas, quotes and line breaks', () => {
  const rows = [{ a: 'x, y', b: 'say "hi"' }, { a: 'two\nlines', b: '' }];
  assert.deepEqual(parseCSV(toCSV(['a', 'b'], rows)).rows, rows);
});

test('a clean file has no problems', () => {
  const p = parseCSV('id,n,kind,when,url\n1,3,a,2026-12-01,https://x.org\n2,,,,\n');
  assert.deepEqual(validate(DS, p), []);
});

test('each kind of problem is caught, in plain words', () => {
  const p = parseCSV('id,n,kind,when,url\n,11,c,2026-13-40,http://x\n2,-1,a,,\n2,x,a,,\n');
  const out = validate(DS, p).join('\n');
  for (const want of ['id is empty', 'n 11 is above 10', 'kind "c" is not one of', 'when "2026-13-40" is not a date',
    'url "http://x" doesn\'t match', 'n -1 is below 0', 'n "x" is not a integer', 'duplicate key 2']) assert.match(out, new RegExp(want.replace(/[().]/g, '\\$&')));
});

test('wrong or reordered columns stop the check', () => {
  assert.match(validate(DS, parseCSV('n,id,kind,when,url\n1,1,a,,\n'))[0], /columns are/);
});

test('too few rows is a problem', () => {
  assert.match(validate({ ...DS, minRows: 5 }, parseCSV('id,n,kind,when,url\n1,,,,\n')).join(), /only 1 rows/);
});

test('a big drop in rows is suspicious, a small one is not', () => {
  assert.equal(suspiciousDrop(100, 70), true);
  assert.equal(suspiciousDrop(100, 80), false);
  assert.equal(suspiciousDrop(0, 0), false);
});

test('Climate Burden Index JSON becomes one row per tract, unscored tracts kept with their reason', () => {
  const json = { tracts: {
    '42101000200': { tract: 'Census Tract 2', neighborhood: 'Society Hill', population: 10, score: null, reason: 'Not enough data', context: { percent_disabled: null, percent_minority: 50, percent_below_200pct_poverty: null, extreme_heat_days: 10 } },
    '42101000101': { tract: 'Census Tract 1.01', neighborhood: 'Old City', population: 1947, score: 15.5, tier: 'Lower', primary_driver: 'Air Quality', local_driver: 'Air Quality',
      components: { 'Social Vulnerability': 8, 'Heat Exposure': 40, 'Flood Risk': 0, 'Air Quality': 92, 'Housing Instability': 34 },
      context: { percent_disabled: 9.4, percent_minority: 21.3, percent_below_200pct_poverty: 5.0333, extreme_heat_days: 10 } } } };
  const { header, rows } = parseCSV(cbiToCSV(json));
  assert.deepEqual(header, CBI_COLUMNS);
  assert.equal(rows[0].geoid, '42101000101');
  assert.equal(rows[0].air_quality, '92');
  assert.equal(rows[1].score, '');
  assert.equal(rows[1].reason, 'Not enough data');
});
