// Money: amounts are stored as published (currency + period). Totals only add USD amounts with a
// month or year period, converted to per month; everything else is shown but left out of totals.
function fmtMoney(m) {
  if (!m) return '?';
  const sym = { USD: '$', EUR: '€', GBP: '£' }[m.currency] || (m.currency ? m.currency + ' ' : '');
  let s = m.amount != null ? sym + Number(m.amount).toLocaleString('en-US') : '';
  if (m.percent != null) s += (s ? ' (' : '') + m.percent + '%' + (s ? ')' : '');
  const per = { month: ' / month', year: ' / year', 'one-off': ' one-off' }[m.period] || '';
  return (s || '?') + (s ? per : '');
}
function perMonthUSD(m) {
  if (!m || m.amount == null || m.currency !== 'USD') return null;
  if (m.period === 'month') return m.amount;
  if (m.period === 'year') return m.amount / 12;
  return null;
}
// Annual projection from published figures. Everything is labelled by how solid it is.
function projection(servers) {
  const costs = [], goalsUSD = [], gbp = [];
  for (const s of servers) {
    const f = s.funding || {};
    const c = perMonthUSD(f.cost); if (c != null) costs.push(c);
    const g = perMonthUSD(f.goal); if (g != null) goalsUSD.push(g);
    if (f.goal && f.goal.currency === 'GBP' && f.goal.period === 'month') gbp.push(f.goal.amount);
  }
  const sum = a => a.reduce((x, y) => x + y, 0);
  const sorted = [...costs].sort((a, b) => a - b);
  const median = sorted.length ? (sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2) : 0;
  const liveServers = servers.filter(s => s.status === 'live');
  const live = liveServers.length;
  // Estimate: each live server's published cost, else its goal, else the median published cost.
  let estMonth = 0, estPublished = 0;
  for (const s of liveServers) {
    const f = s.funding || {};
    const v = perMonthUSD(f.cost) ?? perMonthUSD(f.goal);
    if (v != null) { estMonth += v; estPublished++; } else estMonth += median;
  }
  const year2026 = servers.map(s => (s.funding || {}).raisedTotal).filter(r => r && r.currency === 'USD' && /^2026/.test(r.scope));
  return {
    costYear: sum(costs) * 12, costServers: costs.length,
    goalYear: sum(goalsUSD) * 12, goalServers: goalsUSD.length,
    goalYearGBP: sum(gbp) * 12, goalServersGBP: gbp.length,
    median, live, estPublished, estimateYear: estMonth * 12,
    raised2026: sum(year2026.map(r => r.amount)), raised2026Servers: year2026.length
  };
}
if (typeof module !== 'undefined') module.exports = { fmtMoney, perMonthUSD, projection };
