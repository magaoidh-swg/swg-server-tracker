// Regenerates the server and client tables in README.md from data/servers.json.
// Usage: node scripts/build-readme.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('data/servers.json', 'utf8'));
const label = {
  backend: { core3: 'Core3', mmoserver: 'MMOServer (ANH)', 'nge-source': 'NGE source', holocore: 'Holocore', unknown: 'Unknown' },
  era: { 'pre-cu': 'Pre-CU', cu: 'CU', nge: 'NGE', hybrid: 'Hybrid' },
  status: { live: 'Live', beta: 'Beta', dev: 'In development', closing: 'Closing', dormant: 'Dormant', offline: 'Offline', unknown: 'Unknown' },
  source: { public: '🟢 Public', partial: '🟡 Partial', closed: '🔴 Closed' }
};
const cell = s => String(s ?? '').replace(/\|/g, '\\|');
const groups = [
  ['core3', 'SWGEmu Core3 based'],
  ['mmoserver', 'SWG:ANH MMOServer based'],
  ['unknown', 'Backend not stated'],
  ['holocore', 'Holocore (ProjectSWG)'],
  ['nge-source', 'NGE source based (SWG-Source and the leaked NGE code)']
];

let out = '';
for (const [backend, title] of groups) {
  const rows = data.servers.filter(s => s.backend === backend);
  if (!rows.length) continue;
  out += `\n### ${title}\n\n| Server | Era | Client | Status | Source | Links |\n|---|---|---|---|---|---|\n`;
  for (const s of rows) {
    const links = Object.entries(s.links || {}).map(([k, u]) => `[${k}](${u})`).join(' · ');
    out += `| **${cell(s.name)}** | ${label.era[s.era]} | ${cell(s.client)} | ${label.status[s.status]} | ${label.source[s.source]} | ${links} |\n`;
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
