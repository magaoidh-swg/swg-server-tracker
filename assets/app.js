(async function () {
  const [data, feat] = await Promise.all(
    ['data/servers.json', 'data/features.json'].map(async u => (await fetch(u, { cache: 'no-cache' })).json()));
  const L = data.legend;
  const label = {
    backend: { core3: 'Core3', mmoserver: 'MMOServer', 'nge-source': 'SOE', holocore: 'Holocore', unknown: 'Unknown' },
    era: { 'pre-cu': 'Pre-CU', cu: 'CU', nge: 'NGE', hybrid: 'Hybrid' },
    status: { live: 'Live', beta: 'Beta', dev: 'In development', closing: 'Closing', dormant: 'Dormant', offline: 'Offline', unknown: 'Unknown' },
    source: { public: 'Public', partial: 'Partial', closed: 'Closed' }
  };
  const statusOrder = ['live', 'beta', 'closing', 'dev', 'dormant', 'unknown', 'offline'];
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') n.className = v; else n.setAttribute(k, v);
    }
    for (const k of kids) if (k != null) n.append(k);
    return n;
  };

  document.getElementById('updated').textContent = data.updated;
  for (const n of document.querySelectorAll('.n-servers')) n.textContent = data.servers.length;

  for (const key of ['backend', 'era', 'status', 'source']) {
    const sel = document.getElementById('f-' + key);
    for (const v of Object.keys(L[key])) sel.append(el('option', { value: v }, label[key][v]));
    sel.addEventListener('change', render);
  }
  document.getElementById('q').addEventListener('input', render);

  const servers = [...data.servers].sort((a, b) =>
    statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status) || a.name.localeCompare(b.name));
  const tbody = document.querySelector('#servers tbody');

  // The main ways in: website, wiki, Discord, and code (source repo or GitHub/GitLab org).
  function quickLinks(s) {
    const l = s.links || {};
    const picks = [
      ['Site', l.site || l.site2],
      ['Wiki', l.wiki],
      ['Discord', l.discord],
      ['Code', l.source || l.github || l.gitlab]
    ];
    const td = el('td', { class: 'quick' });
    for (const [name, url] of picks) {
      if (!url) continue;
      const a = el('a', { href: url, rel: 'noopener' }, name);
      a.addEventListener('click', e => e.stopPropagation());
      td.append(a, ' ');
    }
    return td;
  }

  // Domain registration date from RDAP/WHOIS (the current registration, so a lapsed and re-bought domain shows the new date).
  function domainCell(d) {
    if (!d || !d.registered) return el('td', { class: 'dom unknown', title: (d && d.note) || 'Not found' }, '?');
    const title = d.name + ': registered ' + d.registered + (d.expires ? ', expires ' + d.expires : '') + (d.via ? ' (' + d.via + ', checked ' + d.checked + ')' : '');
    return el('td', { class: 'dom', title }, d.registered);
  }

  // "linuxGuide" -> "Linux guide", "faq" -> "FAQ"
  const linkWords = { faq: 'FAQ', patchNotes: 'Patch notes', site2: 'Second site', gitlab: 'GitLab', github: 'GitHub', youtube: 'YouTube', devTools: 'Developer tools' };
  function linkLabel(k) {
    if (linkWords[k]) return linkWords[k];
    const w = k.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
    return w.charAt(0).toUpperCase() + w.slice(1);
  }

  function detail(s) {
    const td = el('td', { colspan: '10' });
    td.append(el('p', {}, s.summary));
    if (s.domain && s.domain.name) {
      const d = s.domain;
      td.append(el('p', {}, el('strong', {}, 'Domain: '), d.name +
        (d.registered ? ', registered ' + d.registered : '') + (d.expires ? ', paid up to ' + d.expires : '') +
        (d.note ? '. ' + d.note : '') + (d.via ? ' (' + d.via + ', checked ' + d.checked + ')' : '')));
    }
    td.append(el('p', {}, el('strong', {}, 'Client: '), s.client));
    if (s.highlights && s.highlights.length) {
      const hl = el('ul', { class: 'highlights' });
      for (const h of s.highlights) hl.append(el('li', {}, h));
      td.append(el('p', {}, el('strong', {}, 'What stands out')), hl);
    }
    if (s.inspected) {
      const ul = el('ul', { class: 'highlights' });
      for (const x of s.inspected.findings) ul.append(el('li', {}, x));
      td.append(el('p', {}, el('strong', {}, 'Client files inspected (' + s.inspected.date + ')'), el('span', { class: 'sub' }, s.inspected.method)), ul);
    }
    if (s.launched) td.append(el('p', {}, el('strong', {}, 'Launched: '), s.launched));
    const links = el('ul', { class: 'links' });
    for (const [k, url] of Object.entries(s.links || {}))
      links.append(el('li', {}, el('a', { href: url, rel: 'noopener' }, linkLabel(k))));
    td.append(links);
    if (s.claims && s.claims.length) {
      td.append(el('p', {}, el('strong', {}, 'Claims checked')));
      const ul = el('ul', { class: 'claims' });
      for (const c of s.claims)
        ul.append(el('li', {}, el('span', { class: 'v v-' + c.verdict }, c.verdict), c.claim, c.note ? ' — ' + c.note : ''));
      td.append(ul);
    }
    const issue = 'https://github.com/magaoidh-swg/swg-server-tracker/issues/new?template=correction.yml&title=' + encodeURIComponent('[Correction] ' + s.name) + '&server=' + encodeURIComponent(s.name);
    td.append(el('p', { class: 'report' }, 'Something wrong or missing here? ', el('a', { href: issue, rel: 'noopener' }, 'Report a correction'), ' with links or screenshots.'));
    return el('tr', { class: 'detail', hidden: '' }, td);
  }

  function render() {
    const q = document.getElementById('q').value.trim().toLowerCase();
    const f = {};
    for (const key of ['backend', 'era', 'status', 'source']) f[key] = document.getElementById('f-' + key).value;
    tbody.replaceChildren();
    let n = 0;
    const shown = [];
    for (const s of servers) {
      if (Object.entries(f).some(([k, v]) => v && s[k] !== v)) continue;
      if (q && !(s.name + ' ' + s.tagline + ' ' + s.summary + ' ' + s.client).toLowerCase().includes(q)) continue;
      n++;
      shown.push(s);
      const row = el('tr', { class: 'row', tabindex: '0', 'aria-expanded': 'false' },
        el('td', {}, s.name),
        el('td', {}, label.backend[s.backend]),
        el('td', {}, label.era[s.era]),
        el('td', { class: 'client' }, s.clientShort),
        el('td', { class: 'tagline' }, s.tagline),
        el('td', {}, el('span', { class: 'tag st-' + s.status }, label.status[s.status])),
        domainCell(s.domain),
        el('td', {}, el('span', { class: 'tag src-' + s.source }, label.source[s.source])),
        el('td', { class: 'cost' + ((s.funding || {}).cost ? '' : ' unknown') }, fmtMoney((s.funding || {}).cost)),
        quickLinks(s));
      const d = detail(s);
      const toggle = () => {
        d.hidden = !d.hidden;
        row.setAttribute('aria-expanded', String(!d.hidden));
      };
      row.addEventListener('click', toggle);
      row.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
      tbody.append(row, d);
    }
    document.getElementById('count').textContent = `${n} of ${servers.length} servers`;
    renderMatrix(shown);
  }

  // Feature matrix: one row per server (same filters as the table), one column per feature.
  const mark = { stock: '✓', custom: '★', partial: '◐', no: '✕', planned: '…', na: '·', unknown: '', yes: '✓', nope: '✕' };
  const vLabel = { stock: 'Stock', custom: 'Custom', partial: 'Partial', no: 'Missing', planned: 'Planned', na: 'Not this era', unknown: 'Unknown', yes: 'Yes', nope: 'No' };
  const groupSel = document.getElementById('m-group');
  for (const g of feat.groups) groupSel.append(el('option', { value: g.id }, g.name));
  groupSel.addEventListener('change', () => render());
  const mlegend = document.getElementById('m-legend');
  for (const [v, text] of Object.entries(feat.values))
    mlegend.append(el('span', { class: 'mk-item' }, el('span', { class: 'mk mk-' + v }, mark[v] || ' '), ' ' + vLabel[v], el('span', { class: 'sr' }, ': ' + text)));
  mlegend.append(el('span', { class: 'mk-item' }, el('span', { class: 'mk mk-stock base' }, mark.stock), " Faded: assumed from the server's base code"));
  const yesnoNames = feat.groups.filter(g => g.yesno).map(g => g.name.replace(/ \(.*\)$/, ''));
  if (yesnoNames.length) mlegend.append(el('span', { class: 'mk-item' }, el('span', { class: 'mk mk-yes' }, mark.yes), el('span', { class: 'mk mk-nope' }, mark.nope),
    ' In ' + yesnoNames.join(' and ') + ' rows: simply yes or no'));
  const info = document.getElementById('m-info');

  // Cell detail as a popover next to the selected cell (a bottom sheet on narrow screens).
  const pop = el('div', { class: 'm-pop', role: 'dialog', 'aria-modal': 'false', hidden: '' });
  document.body.append(pop);
  let popCell = null;
  function closeCellPop(refocus) {
    if (pop.hidden) return;
    pop.hidden = true;
    if (popCell) { popCell.classList.remove('sel'); if (refocus) popCell.focus(); }
    popCell = null;
  }
  function openCellPop(td, s, f, c) {
    if (popCell) popCell.classList.remove('sel');
    popCell = td; td.classList.add('sel');
    const close = el('button', { class: 'm-pop-x', 'aria-label': 'Close' }, '✕');
    close.addEventListener('click', () => closeCellPop(true));
    const body = [
      close,
      el('p', { class: 'm-pop-h' }, el('strong', {}, f.name), el('span', {}, s.name)),
      el('p', { class: 'm-pop-v' }, el('span', { class: 'mk mk-' + c.v + (c.base ? ' base' : '') }, mark[c.v]), ' ' + vLabel[c.v] + (c.base ? ' (assumed from base code)' : ''))
    ];
    if (c.note) body.push(el('p', {}, c.note));
    if (c.src) body.push(el('p', {}, el('a', { href: c.src, rel: 'noopener' }, 'Source')));
    if (f.introduced) body.push(el('p', { class: 'm-pop-sub' }, 'Official since ' + f.introduced));
    pop.replaceChildren(...body);
    pop.setAttribute('aria-label', f.name + ', ' + s.name);
    pop.hidden = false;
    if (window.matchMedia('(max-width: 560px)').matches) { pop.style.left = pop.style.top = ''; pop.classList.add('sheet'); }
    else {
      pop.classList.remove('sheet');
      const r = td.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight, m = 8;
      let left = r.right + m;
      if (left + pw > window.innerWidth - m) left = r.left - pw - m;
      left = Math.max(m, Math.min(left, window.innerWidth - pw - m));
      let top = r.top + r.height / 2 - ph / 2;
      top = Math.max(m, Math.min(top, window.innerHeight - ph - m));
      pop.style.left = (left + window.scrollX) + 'px';
      pop.style.top = (top + window.scrollY) + 'px';
    }
    close.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCellPop(true); });
  document.addEventListener('click', e => { if (!pop.hidden && !pop.contains(e.target) && !(popCell && popCell.contains(e.target))) closeCellPop(false); });
  window.addEventListener('resize', () => closeCellPop(false));
  document.querySelector('.matrix-scroll')?.addEventListener('scroll', () => closeCellPop(false), { passive: true });

  // Features down the side (grouped), servers across the top (grouped by backend family).
  // One column group per server architecture: name on top, team underneath.
  const colGroups = [
    { id: 'core3', arch: 'Core3', team: 'SWGEmu' },
    { id: 'mmoserver', arch: 'MMOServer', team: 'ANH' },
    { id: 'holocore', arch: 'Holocore', team: 'ProjectSWG' },
    { id: 'nge-source', arch: 'SWG-Source', team: 'SOE' },
    { id: 'unknown', arch: 'Unknown', team: 'not stated' }
  ];
  const MIN_GROUP_PX = 84; // wide enough for the two-line group label
  function renderMatrix(list) {
    closeCellPop(false);
    const groups = feat.groups.filter(g => !groupSel.value || g.id === groupSel.value);
    const cols = colGroups.flatMap(g => list.filter(s => s.backend === g.id));
    const firsts = new Set(colGroups.map(g => cols.find(s => s.backend === g.id)).filter(Boolean));
    const gs = s => firsts.has(s) ? ' gstart' : '';
    const table = document.getElementById('matrix');
    const head1 = el('tr', {}, el('th', { class: 'stick', rowspan: '2', scope: 'col' }, 'Feature'));
    const head2 = el('tr');
    for (const g of colGroups) {
      const n = cols.filter(s => s.backend === g.id).length;
      if (n) head1.append(el('th', { colspan: String(n), class: 'grp gstart', scope: 'colgroup', title: g.arch + ' (' + g.team + ')' },
        el('span', { class: 'g-arch' }, g.arch), el('span', { class: 'g-team' }, '(' + g.team + ')')));
    }
    for (const s of cols)
      head2.append(el('th', { class: 'feat' + gs(s), scope: 'col', title: s.name + ' · ' + label.backend[s.backend] + ' · ' + label.era[s.era] + ' · ' + s.tagline },
        el('span', {}, s.name)));
    const body = el('tbody');
    for (const g of groups) {
      body.append(el('tr', { class: 'grprow' }, el('th', { class: 'stick', scope: 'rowgroup' }, g.name),
        el('td', { colspan: String(cols.length) })));
      for (const f of g.features) {
        const tr = el('tr', {}, el('th', { class: 'stick', scope: 'row', title: f.desc + (f.introduced ? ' (' + f.introduced + ')' : '') }, f.name));
        for (const s of cols) {
          const c0 = resolveCell(s, f, feat);
          // Yes/no rows: whatever the server has is its own work, so show a plain tick or cross.
          const c = g.yesno ? { ...c0, v: c0.v === 'stock' || c0.v === 'custom' ? 'yes' : c0.v === 'no' ? 'nope' : c0.v } : c0;
          const td = el('td', { class: 'cell' + gs(s), title: s.name + ' · ' + vLabel[c.v] + (c.note ? ': ' + c.note : '') }, el('span', { class: 'mk mk-' + c.v + (c.base ? ' base' : '') }, mark[c.v]));
          if (c.v !== 'unknown') {
            td.tabIndex = 0;
            const show = () => {
              const kids = [el('strong', {}, s.name + ' · ' + f.name + ': '), vLabel[c.v] + (c.base ? ' (assumed)' : '')];
              if (c.note) kids.push(' — ' + c.note);
              if (c.src) kids.push(' ', el('a', { href: c.src, rel: 'noopener' }, 'source'));
              if (f.introduced) kids.push(el('span', { class: 'sub-inline' }, ' · Official since ' + f.introduced));
              info.replaceChildren(...kids);
              openCellPop(td, s, f, c);
            };
            td.addEventListener('click', show);
            td.addEventListener('keydown', e => { if (e.key === 'Enter') show(); });
          }
          tr.append(td);
        }
        body.append(tr);
      }
    }
    // Groups with only one or two servers get wider columns so their label fits.
    const groupSize = id => cols.filter(s => s.backend === id).length;
    const colgroup = el('colgroup', {}, el('col', { class: 'c-feat' }), ...cols.map(s => {
      const n = groupSize(s.backend);
      return el('col', n * 34 < MIN_GROUP_PX ? { class: 'c-srv', style: 'width:' + Math.ceil(MIN_GROUP_PX / n) + 'px' } : { class: 'c-srv' });
    }));
    table.replaceChildren(colgroup, el('thead', {}, head1, head2), body);
  }

  render();

  // Running costs and donations
  (function renderMoney() {
    const tbody = document.querySelector('#money tbody');
    const cell = (m) => {
      if (!m) return el('td', { class: 'unknown' }, '?');
      const td = el('td', {}, m.src ? el('a', { href: m.src, rel: 'noopener' }, fmtMoney(m)) : fmtMoney(m));
      if (m.note) td.append(el('span', { class: 'sub' }, m.note));
      return td;
    };
    const rows = [...data.servers].sort((a, b) => {
      const k = s => (perMonthUSD((s.funding || {}).cost) ?? -1);
      return k(b) - k(a) || a.name.localeCompare(b.name);
    });
    const t = { cost: 0, goal: 0, raised: 0, nCost: 0, nGoal: 0, nRaised: 0, any: 0 };
    for (const s of rows) {
      const f = s.funding || {};
      if (f.cost || f.goal || f.raised) t.any++;
      const c = perMonthUSD(f.cost), g = perMonthUSD(f.goal), r = perMonthUSD(f.raised);
      if (c != null) { t.cost += c; t.nCost++; }
      if (g != null) { t.goal += g; t.nGoal++; }
      if (r != null) { t.raised += r; t.nRaised++; }
      const pct = f.raised && f.raised.percent != null ? f.raised.percent
        : (f.raised && f.goal && f.raised.amount != null && f.goal.amount && f.raised.currency === f.goal.currency
          ? Math.round(100 * f.raised.amount / f.goal.amount) : null);
      const bar = pct == null ? el('td', { class: 'unknown' }, '?')
        : el('td', {}, el('span', { class: 'bar' }, el('span', { style: 'width:' + Math.min(100, pct) + '%' })), ' ' + pct + '%');
      tbody.append(el('tr', {}, el('th', { scope: 'row' }, s.name), cell(f.cost), cell(f.goal), cell(f.raised), bar,
        el('td', { class: 'sub-cell' }, f.asOf || '')));
    }
    const usd = n => '$' + Math.round(n).toLocaleString('en-US') + ' / month';
    document.querySelector('#money tfoot').append(el('tr', {},
      el('th', { scope: 'row' }, 'Total (USD per month)'),
      el('td', {}, usd(t.cost), el('span', { class: 'sub' }, t.nCost + ' servers')),
      el('td', {}, usd(t.goal), el('span', { class: 'sub' }, t.nGoal + ' servers')),
      el('td', {}, usd(t.raised), el('span', { class: 'sub' }, t.nRaised + ' servers')),
      el('td', {}, ''), el('td', {}, '')));
    // Annual projection tiles
    const p = projection(data.servers);
    const yr = n => '$' + Math.round(n).toLocaleString('en-US');
    const tile = (label, value, sub, kind) => el('div', { class: 'tile ' + kind },
      el('span', { class: 'tile-label' }, label), el('span', { class: 'tile-value' }, value), el('span', { class: 'tile-sub' }, sub));
    document.getElementById('proj').append(
      tile('Published running costs', yr(p.costYear) + ' / year', p.costServers + ' servers state what they cost; monthly costs × 12', 'hard'),
      tile('Published donation goals', yr(p.goalYear) + ' / year', p.goalServers + ' servers in US dollars' + (p.goalServersGBP ? ', plus £' + Math.round(p.goalYearGBP).toLocaleString('en-GB') + ' / year from ' + p.goalServersGBP + ' in pounds' : ''), 'hard'),
      tile('Raised in 2026 so far', yr(p.raised2026), 'only the ' + p.raised2026Servers + ' servers that publish a yearly total', 'hard'),
      tile('Rough scene-wide estimate', '~' + yr(p.estimateYear) + ' / year', 'All ' + p.live + ' live servers: their published cost or goal where given (' + p.estPublished + '), otherwise the median published cost of ' + yr(p.median) + ' / month. An estimate, not a measurement', 'estimate'));
    document.getElementById('m-total').textContent = t.any + ' of ' + data.servers.length +
      ' servers publish at least one figure. Together the published running costs come to about ' + usd(t.cost) + ' (' + t.nCost + ' servers).';
  })();

  const byId = Object.fromEntries(data.servers.map(s => [s.id, s.name]));
  const clients = document.getElementById('clients');
  for (const c of data.clients) {
    const card = el('article', { class: 'card' },
      el('h3', {}, c.name),
      el('p', { class: 'arch' }, `${label.era[c.era]} · ${c.arch} · `,
        el('span', { class: 'tag src-' + c.source }, label.source[c.source] + ' source')),
      el('p', {}, c.summary));
    if (c.usedBy) card.append(el('p', {}, el('strong', {}, 'Used by: '), c.usedBy.map(id => byId[id]).join(', ')));
    for (const [k, url] of Object.entries(c.links || {})) card.append(el('a', { href: url, rel: 'noopener' }, k));
    clients.append(card);
  }

  // Launcher gallery
  try {
    const lj = await (await fetch('data/launchers.json', { cache: 'no-cache' })).json();
    const all = lj.launchers || [];
    const items = all.filter(l => !l.status);
    const missing = all.filter(l => l.status);
    // Side-by-side table: one row per captured launcher, grouped by technology.
    (function renderLauncherTable() {
      const tb = document.querySelector('#ltable tbody');
      const fam = ['Qt (C++)', 'Tauri', '.NET', 'Java', 'Kotlin (JVM)', 'Electron'];
      const rank = l => { const i = fam.indexOf(l.family); return i < 0 ? fam.length : i; };
      const rows = [...items].sort((a, b) => rank(a) - rank(b) || (byId[a.server] || a.server).localeCompare(byId[b.server] || b.server));
      const yn = (v, why) => {
        const td = el('td', { class: 'c' });
        if (v === true) td.append(el('span', { class: 'yn yes', title: why || 'Yes' }, '✓'), el('span', { class: 'sr' }, 'Yes'));
        else if (v === false) td.append(el('span', { class: 'yn no', title: why || 'No' }, '✕'), el('span', { class: 'sr' }, 'No'));
        else td.append(el('span', { class: 'yn unk', title: why || 'Not checked' }, ''), el('span', { class: 'sr' }, 'Unknown'));
        return td;
      };
      for (const l of rows) {
        const f = l.facts || {};
        const deps = l.dependencies || [];
        const plat = el('td', { class: 'plat' });
        for (const [k, n] of [['windows', 'W'], ['macos', 'M'], ['linux', 'L']]) {
          const has = (f.platforms || []).includes(k);
          plat.append(el('span', { class: 'pf' + (has ? ' on' : ''), title: (has ? '' : 'No ') + { windows: 'Windows', macos: 'macOS', linux: 'Linux' }[k] }, n));
        }
        if (!f.platforms) plat.replaceChildren();
        tb.append(el('tr', {},
          el('th', { scope: 'row' }, byId[l.server] || l.server),
          el('td', {}, l.name, l.version ? el('span', { class: 'sub' }, 'v' + l.version) : null),
          el('td', {}, l.family || ''),
          el('td', {}, f.runtime || l.tech || '', f.runtimeReleased ? el('span', { class: 'sub' }, 'released ' + f.runtimeReleased) : null),
          el('td', { class: 'sup', title: f.runtimeSupportNote || '' },
            f.runtimeSupported == null ? '' : el('span', { class: 'tag ' + (f.runtimeSupported ? 'sup-in' : 'sup-out') }, f.runtimeSupported ? 'In support' : 'Out of support'),
            f.support ? el('span', { class: 'sub' }, f.support) : null),
          yn(l.selfContained, deps.length ? 'Needs ' + deps.join(', ') : null),
          yn(f.native, f.nativeNote),
          yn(f.arch ? f.arch === 'x64' || f.arch === 'arm64' : null, f.arch || null),
          yn(f.signed, f.signer || null),
          yn(f.autoUpdate, f.autoUpdateHow || null),
          plat));
      }
    })();
    const gal = document.getElementById('launchers');
    const dlg = document.getElementById('l-dialog');
    if (!items.length) {
      gal.append(el('p', { class: 'hint' }, 'Screenshots coming soon.'));
    } else {
      const techs = new Set(items.map(l => l.family || l.tech).filter(Boolean));
      const needy = items.filter(l => (l.dependencies || []).length).length;
      const nServers = data.servers.length;
      document.getElementById('l-count').textContent = nServers + ' servers, ' + items.length + ' launchers captured, built with ' + techs.size + ' different technologies. ' +
        (needy === 1 ? 'Only 1 needs' : needy + ' need') + ' something installed first.';
      for (const l of items) {
        const name = byId[l.server] || l.server;
        const cap = name + ' · ' + l.name + (l.version ? ' ' + l.version : '') + (l.tech ? ' · ' + l.tech : '');
        const card = el('figure', { class: 'l-card' });
        // Screenshots: 'shots' [{src, caption}] or a single 'image' (before login).
        const shots = l.shots || (l.image ? [{ src: l.image, caption: 'Before login' }] : []);
        const open = sh => {
          const big = document.getElementById('l-big');
          big.src = sh.src; big.alt = 'The ' + name + ' launcher' + (sh.caption ? ', ' + sh.caption.toLowerCase() : '');
          document.getElementById('l-cap').textContent = cap + (sh.caption ? ' · ' + sh.caption : '');
          dlg.showModal();
        };
        if (shots.length) {
          const img = el('img', { src: shots[0].src, alt: 'The ' + name + ' launcher', loading: 'lazy' });
          const btn = el('button', { class: 'l-shot', 'aria-label': 'Enlarge ' + name + ' launcher' }, img);
          btn.addEventListener('click', () => open(shots[0]));
          card.append(btn);
          if (shots.length > 1) {
            const strip = el('div', { class: 'l-thumbs' });
            for (const sh of shots) {
              const t = el('button', { class: 'l-thumb', 'aria-label': name + ': ' + (sh.caption || 'screenshot') },
                el('img', { src: sh.src, alt: '', loading: 'lazy' }), el('span', {}, sh.caption || ''));
              t.addEventListener('click', () => open(sh));
              strip.append(t);
            }
            card.append(strip);
          }
        } else card.append(el('div', { class: 'l-none' }, 'No screenshot'));
        const meta = el('figcaption', {}, el('strong', {}, name), el('span', { class: 'l-meta' }, l.name + (l.version ? ' ' + l.version : '')));
        if (l.tech) meta.append(el('span', { class: 'tag l-tech' }, l.tech));
        const deps = l.dependencies || [];
        if (deps.length) meta.append(el('span', { class: 'tag l-deps', title: 'You must install this yourself first' }, 'Needs: ' + deps.join(', ')));
        else if (l.selfContained) meta.append(el('span', { class: 'tag l-self', title: 'Runs without installing anything first' }, 'Self-contained'));
        for (const c of l.systemComponents || []) meta.append(el('span', { class: 'tag l-sys', title: 'Usually already present on Windows 10/11' }, c));
        if (l.note) meta.append(el('span', { class: 'l-note' }, l.note));
        card.append(meta);
        gal.append(card);
      }
      const why = { 'no-launcher': 'No launcher', 'not-public': 'Not publicly downloadable', unreachable: "Couldn't download", pending: 'Screenshot to follow' };
      for (const l of missing) {
        const name = byId[l.server] || l.server;
        const meta = el('figcaption', {}, el('strong', {}, name));
        if (l.name) meta.append(el('span', { class: 'l-meta' }, l.name + (l.version ? ' ' + l.version : '')));
        meta.append(el('span', { class: 'l-note' }, l.reason));
        gal.append(el('figure', { class: 'l-card l-missing' }, el('div', { class: 'l-none' }, why[l.status] || 'Not captured'), meta));
      }
      document.getElementById('l-count').textContent += ' ' + missing.length + ' servers have no card yet; they are listed at the end with the reason.';
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    }
  } catch (e) { /* gallery is optional */ }

  const legend = document.getElementById('legend');
  for (const key of ['backend', 'era', 'status', 'source']) {
    const dl = el('dl');
    for (const [v, text] of Object.entries(L[key])) dl.append(el('dt', {}, label[key][v]), el('dd', {}, text));
    legend.append(el('div', {}, el('h3', {}, key[0].toUpperCase() + key.slice(1)), dl));
  }
})();
