// Refresh every dataset from its source tool, check it, and keep it only if it passes.
//   node scripts/sync.mjs           fetch, check, write data/ and data/manifest.json
//   node scripts/sync.mjs --dry     fetch and check, change nothing
// A dataset that fails its checks, or loses more than a quarter of its rows, is left as it was
// and the run exits with an error so the workflow flags it. Other datasets still update.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { DATASETS } from './catalog.mjs';
import { TRANSFORMS, parseCSV, validate, sha256, suspiciousDrop } from './lib.mjs';

const ROOT = new URL('../', import.meta.url);
const DRY = process.argv.includes('--dry');
const manifestPath = new URL('data/manifest.json', ROOT);
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : { datasets: {} };
const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
let failed = 0;

for (const d of DATASETS) {
  try {
    const r = await fetch(d.source, { headers: { 'User-Agent': 'philly-civic-data (github.com/meyeringn/philly-civic-data)' } });
    if (!r.ok) throw new Error(`HTTP ${r.status} from ${d.source}`);
    const text = TRANSFORMS[d.transform](await r.text());
    const parsed = parseCSV(text);
    const problems = validate(d, parsed);
    if (problems.length) throw new Error(`${problems.length} problem(s): ${problems.slice(0, 5).join('; ')}`);
    const prev = manifest.datasets[d.name];
    if (prev && suspiciousDrop(prev.rows, parsed.rows.length)) throw new Error(`rows fell from ${prev.rows} to ${parsed.rows.length}; kept the old copy`);
    const hash = sha256(text);
    const changed = !prev || prev.sha256 !== hash;
    console.log(`${changed ? 'new ' : 'same'}  ${d.name}: ${parsed.rows.length} rows`);
    if (DRY) continue;
    const file = new URL(d.file, ROOT);
    mkdirSync(dirname(file.pathname), { recursive: true });
    if (changed) writeFileSync(file, text);
    manifest.datasets[d.name] = {
      file: d.file, rows: parsed.rows.length, bytes: Buffer.byteLength(text), sha256: hash, source: d.source,
      checked_utc: now, changed_utc: changed ? now : prev.changed_utc,
    };
  } catch (e) {
    failed++;
    console.log(`FAIL  ${d.name}: ${e.message}`);
  }
}

if (!DRY) {
  for (const k of Object.keys(manifest.datasets)) if (!DATASETS.some((d) => d.name === k)) delete manifest.datasets[k];
  manifest.checked_utc = now;
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
}
process.exit(failed ? 1 : 0);
