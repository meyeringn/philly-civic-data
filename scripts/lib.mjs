// Shared, pure helpers: CSV in and out, hashing, schema checks, and transforms.
// No network and no file access, so everything here is tested in tests/lib.test.mjs.
import { createHash } from 'node:crypto';

export function parseCSV(text) {
  const rows = []; let row = [], field = '', q = false;
  text = String(text).replace(/^﻿/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { field += '"'; i++; } else if (c === '"') q = false; else field += c; continue; }
    if (c === '"') q = true; else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; } else if (c !== '\r') field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  const clean = rows.filter((r) => r.some((v) => v !== ''));
  return { header: clean[0] || [], rows: clean.slice(1).map((r) => Object.fromEntries((clean[0] || []).map((h, k) => [h, r[k] ?? '']))) };
}

const cell = (v) => {
  if (v === null || v === undefined) return '';
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const toCSV = (header, rows) => [header.join(','), ...rows.map((r) => header.map((h) => cell(r[h])).join(','))].join('\n') + '\n';

export const sha256 = (text) => createHash('sha256').update(text).digest('hex');

const TYPES = {
  string: () => true,
  integer: (v) => /^-?\d+$/.test(v),
  number: (v) => /^-?\d+(\.\d+)?$/.test(v),
  date: (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)),
  datetime: (v) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?Z$/.test(v) && !Number.isNaN(Date.parse(v)),
};

// Check a parsed CSV against a dataset's fields. Returns a list of plain-language problems (empty = valid).
export function validate(dataset, parsed) {
  const problems = [];
  const names = dataset.fields.map((f) => f.name);
  if (parsed.header.join(',') !== names.join(',')) {
    problems.push(`columns are [${parsed.header.join(', ')}], expected [${names.join(', ')}]`);
    return problems;
  }
  if (parsed.rows.length < (dataset.minRows || 1)) problems.push(`only ${parsed.rows.length} rows, expected at least ${dataset.minRows || 1}`);
  const seen = new Map();
  parsed.rows.forEach((row, i) => {
    const line = i + 2;
    for (const f of dataset.fields) {
      const v = row[f.name];
      if (v === '') { if (f.required) problems.push(`row ${line}: ${f.name} is empty`); continue; }
      if (!TYPES[f.type](v)) { problems.push(`row ${line}: ${f.name} "${v}" is not a ${f.type}`); continue; }
      if (f.enum && !f.enum.includes(v)) problems.push(`row ${line}: ${f.name} "${v}" is not one of ${f.enum.join(', ')}`);
      if (f.min !== undefined && Number(v) < f.min) problems.push(`row ${line}: ${f.name} ${v} is below ${f.min}`);
      if (f.max !== undefined && Number(v) > f.max) problems.push(`row ${line}: ${f.name} ${v} is above ${f.max}`);
      if (f.pattern && !new RegExp(f.pattern).test(v)) problems.push(`row ${line}: ${f.name} "${v}" doesn't match ${f.pattern}`);
    }
    const key = dataset.primaryKey.map((k) => row[k]).join(' | ');
    if (seen.has(key)) problems.push(`row ${line}: duplicate key ${key} (also row ${seen.get(key)})`);
    else seen.set(key, line);
  });
  return problems;
}

// A refresh that loses a big share of rows is far more likely a broken source than real news.
export function suspiciousDrop(previousRows, newRows, share = 0.25) {
  return previousRows > 0 && newRows < previousRows * (1 - share);
}

// Climate Burden Index: the published JSON keyed by tract becomes one CSV row per tract.
export const CBI_COLUMNS = ['geoid', 'tract', 'neighborhood', 'population', 'score', 'tier', 'reason', 'primary_driver', 'local_driver',
  'social_vulnerability', 'heat_exposure', 'flood_risk', 'air_quality', 'housing_instability',
  'percent_disabled', 'percent_minority', 'percent_below_200pct_poverty', 'extreme_heat_days'];
export function cbiToCSV(json) {
  const data = typeof json === 'string' ? JSON.parse(json) : json;
  const comp = { social_vulnerability: 'Social Vulnerability', heat_exposure: 'Heat Exposure', flood_risk: 'Flood Risk', air_quality: 'Air Quality', housing_instability: 'Housing Instability' };
  const rows = Object.entries(data.tracts).sort(([a], [b]) => a.localeCompare(b)).map(([geoid, t]) => {
    const r = { geoid, tract: t.tract, neighborhood: t.neighborhood, population: t.population, score: t.score, tier: t.tier, reason: t.reason,
      primary_driver: t.primary_driver, local_driver: t.local_driver };
    for (const [col, key] of Object.entries(comp)) r[col] = t.components ? t.components[key] : null;
    for (const k of ['percent_disabled', 'percent_minority', 'percent_below_200pct_poverty', 'extreme_heat_days']) r[k] = t.context ? t.context[k] : null;
    return r;
  });
  return toCSV(CBI_COLUMNS, rows);
}

export const TRANSFORMS = { copy: (text) => text.replace(/\r\n/g, '\n'), cbiToCSV };
