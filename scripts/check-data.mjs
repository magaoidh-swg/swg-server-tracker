// Checks data/*.json for mistakes the build would not catch: unknown ids, labels without a
// definition, missing screenshots, malformed dates and records without a source.
// Usage: bun scripts/check-data.mjs   (exits 1 and lists every problem)
import { existsSync, readFileSync } from 'node:fs';

const read = f => JSON.parse(readFileSync(`data/${f}.json`, 'utf8'));
const { legend, servers, clients = [], clientLineage = [] } = read('servers');
const { values, groups } = read('features');
const { launchers } = read('launchers');

const problems = [];
const fail = (where, msg) => problems.push(`${where}: ${msg}`);
const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const isUrl = s => typeof s === 'string' && /^https?:\/\//.test(s);

const serverIds = new Set();
for (const s of servers) {
  const at = `servers.json ${s.id}`;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id || '')) fail(at, 'id must be kebab-case');
  if (serverIds.has(s.id)) fail(at, 'duplicate id');
  serverIds.add(s.id);
  for (const k of ['name', 'tagline', 'summary']) if (!s[k]) fail(at, `missing ${k}`);
  for (const k of ['backend', 'era', 'status', 'source'])
    if (!(s[k] in (legend[k] || {}))) fail(at, `${k} "${s[k]}" has no definition in legend.${k}`);
  for (const [k, u] of Object.entries(s.links || {})) if (!isUrl(u)) fail(at, `links.${k} is not a URL`);
  if (s.domain?.checked && !isDate(s.domain.checked)) fail(at, 'domain.checked is not YYYY-MM-DD');
}

const featureIds = new Set(groups.flatMap(g => g.features.map(f => f.id)));
for (const s of servers)
  for (const [id, cell] of Object.entries(s.features || {})) {
    const at = `servers.json ${s.id} features.${id}`;
    if (!featureIds.has(id)) fail(at, 'no such feature in features.json');
    if (!(cell.v in values)) fail(at, `value "${cell.v}" is not one of ${Object.keys(values).join(', ')}`);
  }

for (const c of clients)
  for (const id of c.usedBy || []) if (!serverIds.has(id)) fail(`servers.json client ${c.id}`, `usedBy "${id}" is not a server`);
for (const e of clientLineage)
  if (!/^\d{4}-\d{2}(-\d{2})?$/.test(e.date || '')) fail('servers.json clientLineage', `"${e.date}" is not YYYY-MM or YYYY-MM-DD`);

for (const l of launchers) {
  const at = `launchers.json ${l.server}`;
  if (!serverIds.has(l.server)) fail(at, 'server is not in servers.json');
  for (const img of [l.image, ...(l.shots || []).map(x => x.src)].filter(Boolean))
    if (!existsSync(`public/${img}`)) fail(at, `screenshot public/${img} is missing`);
  if (l.facts?.checked && !isDate(l.facts.checked)) fail(at, 'facts.checked is not YYYY-MM-DD');
  const u = l.uninstall;
  if (u) {
    if (!isDate(u.checked)) fail(at, 'uninstall.checked is not YYYY-MM-DD');
    if (!isUrl(u.src)) fail(at, 'uninstall.src must link to the evidence');
    for (const k of ['registered', 'uninstaller'])
      if (![true, false, null].includes(u[k])) fail(at, `uninstall.${k} must be true, false or null`);
    for (const k of ['removes', 'leaves']) if (!Array.isArray(u[k])) fail(at, `uninstall.${k} must be a list`);
  }
}

if (problems.length) {
  console.error(`${problems.length} problem(s) in data/:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`data/ OK: ${servers.length} servers, ${featureIds.size} features, ${launchers.length} launchers`);
