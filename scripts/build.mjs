// Write datapackage.json, DATA_DICTIONARY.md, and the dataset tables in index.html and README.md
// from scripts/catalog.mjs and data/manifest.json. Run after every sync or catalog change;
// `npm test` fails if any of these files is stale.
//   node scripts/build.mjs           write the files
//   node scripts/build.mjs --check   exit 1 if anything would change
import { readFileSync, writeFileSync } from 'node:fs';
import { DATASETS } from './catalog.mjs';

const ROOT = new URL('../', import.meta.url);
const CHECK = process.argv.includes('--check');
const manifest = JSON.parse(readFileSync(new URL('data/manifest.json', ROOT), 'utf8'));
const PAGES = 'https://meyeringn.github.io/philly-civic-data/';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const day = (iso) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/New_York' });
const fmt = (n) => Number(n).toLocaleString('en-US');
const kb = (b) => (b >= 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);
const stat = (d) => manifest.datasets[d.name];

function datapackage() {
  return {
    profile: 'tabular-data-package',
    name: 'philly-civic-data',
    title: 'Philly Civic Data Commons',
    description: 'Open, versioned civic datasets from Nico Meyering\'s Philadelphia tools, with a data dictionary and automatic checks.',
    homepage: PAGES,
    contributors: [{ title: 'Nico Meyering', role: 'author', path: 'https://github.com/meyeringn' }],
    resources: DATASETS.map((d) => ({
      profile: 'tabular-data-resource',
      name: d.name,
      path: d.file,
      title: d.title,
      description: d.description,
      format: 'csv', mediatype: 'text/csv', encoding: 'utf-8',
      bytes: stat(d)?.bytes, hash: stat(d) ? `sha256:${stat(d).sha256}` : undefined,
      sources: [{ title: d.tool.name, path: d.tool.url }, { title: 'Source file', path: d.source }],
      licenses: [d.license],
      schema: {
        fields: d.fields.map((f) => {
          const constraints = {};
          if (f.required) constraints.required = true;
          if (f.enum) constraints.enum = f.enum;
          if (f.min !== undefined) constraints.minimum = f.min;
          if (f.max !== undefined) constraints.maximum = f.max;
          if (f.pattern) constraints.pattern = f.pattern;
          return { name: f.name, type: f.type, description: f.description, ...(Object.keys(constraints).length ? { constraints } : {}) };
        }),
        primaryKey: d.primaryKey,
        missingValues: [''],
      },
    })),
  };
}

function dictionary() {
  const parts = ['# Data dictionary', '',
    'Every column of every dataset. Generated from `scripts/catalog.mjs` by `npm run build`; don\'t edit by hand.',
    'Column descriptions summarize each source tool\'s own documentation, which is the authority on definitions and method.', ''];
  for (const d of DATASETS) {
    const s = stat(d);
    parts.push(`## ${d.title}`, '', d.description, '',
      `- **File:** [\`${d.file}\`](${d.file})${s ? ` (${fmt(s.rows)} rows, last changed ${day(s.changed_utc)})` : ''}`,
      `- **From:** [${d.tool.name}](${d.tool.url}) · [method](${d.tool.docs}) · [source file](${d.source})`,
      `- **License:** [${d.license.title}](${d.license.path}) · **Credit:** ${d.credit}`,
      `- **Updates:** ${d.updates}`,
      `- **Each row is unique by:** ${d.primaryKey.map((k) => `\`${k}\``).join(' + ')}`, '',
      '| Column | Type | Required | Allowed values | Description |', '|---|---|---|---|---|');
    for (const f of d.fields) {
      const allowed = f.enum ? f.enum.map((v) => `\`${v}\``).join(', ')
        : f.min !== undefined || f.max !== undefined ? [f.min !== undefined ? `≥ ${f.min}` : '', f.max !== undefined ? `≤ ${f.max}` : ''].filter(Boolean).join(', ')
        : f.pattern ? 'see `datapackage.json`' : '';
      parts.push(`| \`${f.name}\` | ${f.type} | ${f.required ? 'yes' : ''} | ${allowed} | ${f.description.replace(/\|/g, '\\|')} |`);
    }
    parts.push('');
  }
  return parts.join('\n');
}

function pageBlock() {
  const rows = DATASETS.map((d) => {
    const s = stat(d);
    return `        <li class="ds">
          <h3><a href="${esc(d.file)}" download>${esc(d.title)}</a></h3>
          <p>${esc(d.description)}</p>
          <dl>
            <div><dt>Download</dt><dd><a href="${esc(d.file)}" download>${esc(d.file.split('/').pop())}<span class="sr">, ${esc(d.title)}</span></a>${s ? ` (CSV, ${fmt(s.rows)} rows, ${kb(s.bytes)})` : ''}</dd></div>
            <div><dt>Last changed</dt><dd>${s ? esc(day(s.changed_utc)) : 'not yet synced'}</dd></div>
            <div><dt>From</dt><dd><a href="${esc(d.tool.url)}">${esc(d.tool.name)}</a> · <a href="${esc(d.tool.docs)}">method<span class="sr"> for ${esc(d.tool.name)}</span></a></dd></div>
            <div><dt>License</dt><dd><a href="${esc(d.license.path)}">${esc(d.license.title)}</a></dd></div>
            <div><dt>Columns</dt><dd><a href="https://github.com/meyeringn/philly-civic-data/blob/main/DATA_DICTIONARY.md#${d.title.toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-')}">${d.fields.length} columns, described<span class="sr">, ${esc(d.title)}</span></a></dd></div>
          </dl>
        </li>`;
  }).join('\n');
  return `<!-- datasets:start -->
      <ul class="datasets">
${rows}
      </ul>
      <p class="meta">Sources last checked ${esc(day(manifest.checked_utc))}. Every file's size and SHA-256 fingerprint are in <a href="data/manifest.json">manifest.json</a>.</p>
      <!-- datasets:end -->`;
}

function readmeBlock() {
  const lines = ['<!-- datasets:start -->', '| Dataset | Rows | Last changed | From | License |', '|---|---:|---|---|---|'];
  for (const d of DATASETS) {
    const s = stat(d);
    lines.push(`| [${d.title}](${d.file}) | ${s ? fmt(s.rows) : ''} | ${s ? day(s.changed_utc) : ''} | [${d.tool.name}](${d.tool.url}) | [${d.license.name}](${d.license.path}) |`);
  }
  lines.push('<!-- datasets:end -->');
  return lines.join('\n');
}

const swap = (text, block) => {
  if (!/<!-- datasets:start -->[\s\S]*<!-- datasets:end -->/.test(text)) throw new Error('datasets markers missing');
  return text.replace(/<!-- datasets:start -->[\s\S]*<!-- datasets:end -->/, block);
};

const outputs = {
  'datapackage.json': JSON.stringify(datapackage(), null, 2) + '\n',
  'DATA_DICTIONARY.md': dictionary(),
  'index.html': swap(readFileSync(new URL('index.html', ROOT), 'utf8'), pageBlock()),
  'README.md': swap(readFileSync(new URL('README.md', ROOT), 'utf8'), readmeBlock()),
};

let stale = 0;
for (const [file, text] of Object.entries(outputs)) {
  const path = new URL(file, ROOT);
  let old = '';
  try { old = readFileSync(path, 'utf8'); } catch {}
  if (old === text) continue;
  if (CHECK) { stale++; console.log(`stale: ${file}`); } else { writeFileSync(path, text); console.log(`wrote ${file}`); }
}
if (CHECK && stale) { console.log('Run `npm run build` and commit the result.'); process.exit(1); }
