(async function () {
  const data = await (await fetch('data/servers.json')).json();
  const L = data.legend;
  const label = {
    backend: { core3: 'Core3', mmoserver: 'MMOServer (ANH)', 'nge-source': 'NGE source', holocore: 'Holocore', unknown: 'Unknown' },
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

  function detail(s) {
    const td = el('td', { colspan: '7' });
    td.append(el('p', {}, s.summary));
    if (s.launched) td.append(el('p', {}, el('strong', {}, 'Launched: '), s.launched));
    const links = el('ul', { class: 'links' });
    for (const [k, url] of Object.entries(s.links || {}))
      links.append(el('li', {}, el('a', { href: url, rel: 'noopener' }, k)));
    td.append(links);
    if (s.claims && s.claims.length) {
      td.append(el('p', {}, el('strong', {}, 'Claims checked')));
      const ul = el('ul', { class: 'claims' });
      for (const c of s.claims)
        ul.append(el('li', {}, el('span', { class: 'v v-' + c.verdict }, c.verdict), c.claim, c.note ? ' — ' + c.note : ''));
      td.append(ul);
    }
    return el('tr', { class: 'detail', hidden: '' }, td);
  }

  function render() {
    const q = document.getElementById('q').value.trim().toLowerCase();
    const f = {};
    for (const key of ['backend', 'era', 'status', 'source']) f[key] = document.getElementById('f-' + key).value;
    tbody.replaceChildren();
    let n = 0;
    for (const s of servers) {
      if (Object.entries(f).some(([k, v]) => v && s[k] !== v)) continue;
      if (q && !(s.name + ' ' + s.summary + ' ' + s.client).toLowerCase().includes(q)) continue;
      n++;
      const row = el('tr', { class: 'row', tabindex: '0', 'aria-expanded': 'false' },
        el('td', {}, s.name),
        el('td', {}, label.backend[s.backend]),
        el('td', {}, label.era[s.era]),
        el('td', { class: 'client' }, s.client),
        el('td', {}, el('span', { class: 'tag st-' + s.status }, label.status[s.status])),
        el('td', {}, el('span', { class: 'tag src-' + s.source }, label.source[s.source])),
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
  }
  render();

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

  const legend = document.getElementById('legend');
  for (const key of ['backend', 'era', 'status', 'source']) {
    const dl = el('dl');
    for (const [v, text] of Object.entries(L[key])) dl.append(el('dt', {}, label[key][v]), el('dd', {}, text));
    legend.append(el('div', {}, el('h3', {}, key[0].toUpperCase() + key.slice(1)), dl));
  }
})();
