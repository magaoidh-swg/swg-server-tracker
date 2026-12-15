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
if (typeof module !== 'undefined') module.exports = { fmtMoney, perMonthUSD };
