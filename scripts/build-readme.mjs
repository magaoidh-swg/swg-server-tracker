// Regenerates the server and client tables in README.md from data/servers.json.
// Usage: node scripts/build-readme.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('data/servers.json', 'utf8'));
const label = {
  backend: { core3: 'Core3 (SWGEmu)', mmoserver: 'MMOServer (SWG:ANH)', 'nge-source': 'NGE source (SWG-Source)', holocore: 'Holocore (ProjectSWG)', unknown: 'Unknown' },
  era: { 'pre-cu': 'Pre-CU', cu: 'CU', nge: 'NGE', hybrid: 'Hybrid' },
  status: { live: 'Live', beta: 'Beta', dev: 'In development', closing: 'Closing', dormant: 'Dormant', offline: 'Offline', unknown: 'Unknown' },
  source: { public: '🟢 Public', partial: '🟡 Partial', closed: '🔴 Closed' }
};
const cell = s => String(s ?? '').replace(/\|/g, '\\|');
const groups = [
  ['core3', 'Core3 (SWGEmu team)'],
  ['mmoserver', 'MMOServer (SWG:ANH team)'],
  ['holocore', 'Holocore (ProjectSWG team)'],
  ['unknown', 'Backend not stated'],
  ['nge-source', 'NGE source based (SWG-Source and the leaked NGE code)']
];

let out = '';
for (const [backend, title] of groups) {
  const rows = data.servers.filter(s => s.backend === backend);
  if (!rows.length) continue;
  out += `\n### ${title}\n\n| Server | Era | Client | Status | Source | Links |\n|---|---|---|---|---|---|\n`;
  for (const s of rows) {
    const links = Object.entries(s.links || {}).map(([k, u]) => `[${k}](${u})`).join(' · ');
    out += `| **${cell(s.name)}** | ${label.era[s.era]}${s.eraNote ? ': ' + cell(s.eraNote) : ''} | ${cell(s.client)} | ${label.status[s.status]} | ${label.source[s.source]} | ${links} |\n`;
  }
}
out += `\n### Clients\n\n| Client | Era | Build | Source | Used by |\n|---|---|---|---|---|\n`;
const byId = Object.fromEntries(data.servers.map(s => [s.id, s.name]));
for (const c of data.clients) {
  const name = c.links?.source ? `[${c.name}](${c.links.source})` : c.name;
  out += `| ${cell(name)} | ${label.era[c.era]} | ${cell(c.arch)} | ${label.source[c.source]} | ${(c.usedBy || []).map(id => byId[id]).join(', ')} |\n`;
}

const readme = readFileSync('README.md', 'utf8');
const start = '<!-- tables:start -->', end = '<!-- tables:end -->';
const next = readme.replace(new RegExp(`${start}[\\s\\S]*${end}`), `${start}\n${out}\n_Generated from \`data/servers.json\` (checked ${data.updated})._\n${end}`);

if (process.argv.includes('--check')) {
  if (next !== readme) { console.error('README.md is out of date. Run: node scripts/build-readme.mjs'); process.exit(1); }
  console.log('README.md is up to date.');
} else {
  writeFileSync('README.md', next);
  console.log('README.md updated.');
}

// MATRIX.md: one table per feature group, servers as rows.
const feat = JSON.parse(readFileSync('data/features.json', 'utf8'));
const mk = { stock: '✅', custom: '⭐', no: '➖', planned: '🕒' };
let m = `# Feature matrix\n\nWhat each server has changed or added compared to the original game of its era.\nGenerated from \`data/servers.json\` and \`data/features.json\` (checked ${data.updated}).\nThe [website](https://magaoidh-swg.github.io/swg-server-tracker/#matrix-h) shows the notes and sources for every cell.\n\n`;
m += Object.entries(feat.values).map(([v, t]) => `${mk[v] || '(blank)'} **${v}**: ${t}`).join('  \n') + '\n';
const fams = ['core3', 'mmoserver', 'holocore', 'unknown', 'nge-source'];
const order = fams.flatMap(f => data.servers.filter(s => s.backend === f));
m += '\nServers are grouped by backend: ' + fams.map(f => label.backend[f]).join(', ') + '.\n';
for (const g of feat.groups) {
  m += `\n## ${g.name}\n\n| Feature | ${order.map(s => cell(s.name)).join(' | ')} |\n|---|${order.map(() => ':-:').join('|')}|\n`;
  for (const f of g.features) m += `| **${cell(f.name)}** | ${order.map(s => mk[(s.features || {})[f.id]?.v] || '').join(' | ')} |\n`;
}
const prevM = (() => { try { return readFileSync('MATRIX.md', 'utf8'); } catch { return ''; } })();
if (process.argv.includes('--check')) {
  if (prevM !== m) { console.error('MATRIX.md is out of date. Run: node scripts/build-readme.mjs'); process.exit(1); }
} else writeFileSync('MATRIX.md', m);
