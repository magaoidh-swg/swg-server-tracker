// Regenerates the server and client tables in README.md from data/servers.json.
// Usage: node scripts/build-readme.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const { fmtMoney, perMonthUSD, projection } = req('../assets/money.js');
const { resolveCell } = req('../assets/matrix.js');

const data = JSON.parse(readFileSync('data/servers.json', 'utf8'));
const label = {
  backend: { core3: 'Core3', mmoserver: 'MMOServer', 'nge-source': 'SOE', holocore: 'Holocore', unknown: 'Unknown' },
  era: { 'pre-cu': 'Pre-CU', cu: 'CU', nge: 'NGE', hybrid: 'Hybrid' },
  status: { live: 'Live', beta: 'Beta', dev: 'In development', closing: 'Closing', dormant: 'Dormant', offline: 'Offline', unknown: 'Unknown' },
  source: { public: '🟢 Public', partial: '🟡 Partial', closed: '🔴 Closed' }
};
const cell = s => String(s ?? '').replace(/\|/g, '\\|');
const groups = [
  ['core3', 'Core3 (SWGEmu team)'],
  ['mmoserver', 'MMOServer (ANH team)'],
  ['holocore', 'Holocore (ProjectSWG team)'],
  ['unknown', 'Backend not stated'],
  ['nge-source', "SWG-Source (built from SOE's leaked NGE code)"]
];

let out = '';
for (const [backend, title] of groups) {
  const rows = data.servers.filter(s => s.backend === backend);
  if (!rows.length) continue;
  out += `\n### ${title}\n\n| Server | Era | Client | Summary | Status | Domain registered | Source | Links |\n|---|---|---|---|---|---|---|---|\n`;
  for (const s of rows) {
    const links = Object.entries(s.links || {}).map(([k, u]) => `[${k}](${u})`).join(' · ');
    out += `| **${cell(s.name)}** | ${label.era[s.era]} | ${cell(s.clientShort)} | ${cell(s.tagline)} | ${label.status[s.status]} | ${s.domain?.registered || '?'} | ${label.source[s.source]} | ${links} |\n`;
  }
}
{
  out += '\n### Running costs and donations\n\nWhat each server publishes. `?` means it doesn\'t say.\n\n' +
    '| Server | Running cost | Donation goal | Donated so far |\n|---|---|---|---|\n';
  const tot = { c: 0, g: 0, r: 0 };
  const v = m => (m && m.src ? `[${cell(fmtMoney(m))}](${m.src})` : cell(fmtMoney(m)));
  for (const s of data.servers) {
    const f = s.funding || {};
    out += `| ${cell(s.name)} | ${v(f.cost)} | ${v(f.goal)} | ${v(f.raised)} |\n`;
    tot.c += perMonthUSD(f.cost) || 0; tot.g += perMonthUSD(f.goal) || 0; tot.r += perMonthUSD(f.raised) || 0;
  }
  const u = n => '$' + Math.round(n).toLocaleString('en-US') + ' / month';
  out += `| **Total (USD per month)** | **${u(tot.c)}** | **${u(tot.g)}** | **${u(tot.r)}** |\n\n` +
    'Totals add only US-dollar amounts given per month or per year.\n';
  const p = projection(data.servers);
  const y = n => '$' + Math.round(n).toLocaleString('en-US');
  out += '\n**Annual projection** (from published figures):\n\n' +
    '- Published running costs: **' + y(p.costYear) + ' a year** (' + p.costServers + ' servers)\n' +
    '- Published donation goals: **' + y(p.goalYear) + ' a year** (' + p.goalServers + ' servers in US dollars' + (p.goalServersGBP ? ', plus £' + Math.round(p.goalYearGBP).toLocaleString('en-GB') + ' from ' + p.goalServersGBP + ' in pounds' : '') + ')\n' +
    '- Raised in 2026 so far: **' + y(p.raised2026) + '** (the ' + p.raised2026Servers + ' servers that publish a yearly total)\n' +
    '- Rough scene-wide estimate: **~' + y(p.estimateYear) + ' a year** (all ' + p.live + ' live servers: published cost or goal where given, otherwise the median published cost of ' + y(p.median) + ' a month; an estimate, not a measurement)\n';
}
out += `\n### Clients\n\n| Client | Era | Build | Source | Used by |\n|---|---|---|---|---|\n`;
const byId = Object.fromEntries(data.servers.map(s => [s.id, s.name]));
for (const c of data.clients) {
  const name = c.links?.source ? `[${c.name}](${c.links.source})` : c.name;
  out += `| ${cell(name)} | ${label.era[c.era]} | ${cell(c.arch)} | ${label.source[c.source]} | ${(c.usedBy || []).map(id => byId[id]).join(', ')} |\n`;
}
{
  const lj = JSON.parse(readFileSync('data/launchers.json', 'utf8'));
  const yn = v => (v === true ? '✅' : v === false ? '❌' : '');
  const rows = lj.launchers.filter(l => l.facts);
  out += '\n### Launchers\n\nChecked on the installed launcher (' + (rows[0]?.facts.checked || '') + '). ' +
    '**Runtime support**: whether the makers of the runtime still release security fixes for that version, and when that ends or ended. **Native**: no bundled browser engine or virtual machine. ' +
    '**64-bit** is the launcher, not the game. Platforms: W Windows, M macOS, L Linux.\n\n' +
    '| Server | Launcher | Runtime | Runtime support | Self-contained | Native | 64-bit | Signed | Auto-updates | Platforms |\n|---|---|---|---|:-:|:-:|:-:|:-:|:-:|---|\n';
  for (const l of rows.sort((a, b) => byId[a.server].localeCompare(byId[b.server]))) {
    const f = l.facts;
    const plat = [['windows', 'W'], ['macos', 'M'], ['linux', 'L']].filter(([k]) => f.platforms.includes(k)).map(([, n]) => n).join(' ');
    out += `| ${cell(byId[l.server])} | ${cell(l.name)} ${cell(l.version)} | ${cell(f.runtime)} | ${f.runtimeSupported == null ? '' : (f.runtimeSupported ? '✅ In support' : '❌ Out of support')}${f.support ? ': ' + cell(f.support) : ''} | ${yn(l.selfContained)}${l.dependencies.length ? ' (needs ' + cell(l.dependencies.join(', ')) + ')' : ''} | ${yn(f.native)} | ${yn(f.arch ? f.arch !== 'x86' : null)} | ${yn(f.signed)} | ${yn(f.autoUpdate)} | ${plat} |\n`;
  }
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
const mk = { stock: '✅', custom: '⭐', partial: '◐', no: '❌', planned: '🕒', na: '·' };
let m = `# Feature matrix\n\nWhat each server has of the official game (Pre-CU, CU and NGE content), and what it has changed or added.\nGenerated from \`data/servers.json\` and \`data/features.json\` (checked ${data.updated}).\nThe [website](https://magaoidh-swg.github.io/swg-server-tracker/#matrix-h) shows the notes and sources for every cell.\n\n`;
m += Object.entries(feat.values).map(([v, t]) => `${mk[v] || '(blank)'} **${v}**: ${t}`).join('  \n') + '  \nIn the ' + feat.groups.filter(g => g.yesno).map(g => g.name).join(' and ') + ' groups, ✅ and ❌ simply mean yes and no.  \n(✅) in brackets: the server doesn\'t say; assumed from its base code (stock Core3, the current MMOServer or Holocore code, or SOE\'s final NGE code for SWG-Source servers).\n';
const fams = ['core3', 'mmoserver', 'holocore', 'nge-source', 'unknown'];
const order = fams.flatMap(f => data.servers.filter(s => s.backend === f));
m += '\nServers are grouped by backend: ' + fams.filter(f => data.servers.some(s => s.backend === f)).map(f => label.backend[f]).join(', ') + '.\n';
for (const g of feat.groups) {
  m += `\n## ${g.name}\n\n| Feature | ${order.map(s => cell(s.name)).join(' | ')} |\n|---|${order.map(() => ':-:').join('|')}|\n`;
  for (const f of g.features) m += `| **${cell(f.name)}** | ${order.map(s => { const c = resolveCell(s, f, feat); const x = g.yesno && ['stock', 'custom'].includes(c.v) ? '✅' : (mk[c.v] || ''); return c.base && x ? '(' + x + ')' : x; }).join(' | ')} |\n`;
}
const prevM = (() => { try { return readFileSync('MATRIX.md', 'utf8'); } catch { return ''; } })();
if (process.argv.includes('--check')) {
  if (prevM !== m) { console.error('MATRIX.md is out of date. Run: node scripts/build-readme.mjs'); process.exit(1); }
} else writeFileSync('MATRIX.md', m);
