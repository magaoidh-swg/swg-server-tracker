// Works out what one matrix cell shows. Shared by the site and scripts/build-readme.mjs.
// Order: what the server itself states, then "not this era", then the default from its base code.
export function resolveCell(server, feature, feat) {
  const own = (server.features || {})[feature.id];
  if (own) return own;
  const era = server.era, fe = feature.era;
  if (feature.onlyEra && era !== feature.onlyEra)
    return { v: 'na', note: 'Only applies to ' + ({ 'pre-cu': 'Pre-CU', cu: 'CU', nge: 'NGE' }[feature.onlyEra]) + ' servers.', inferred: true };
  if (fe) {
    if (era === 'pre-cu' && fe !== 'pre-cu')
      return { v: 'na', note: 'From the ' + (fe === 'cu' ? 'CU' : 'NGE') + ' era; this server recreates Pre-CU.', inferred: true };
    if (era === 'cu' && fe === 'nge')
      return { v: 'na', note: 'From the NGE era; this server recreates the CU.', inferred: true };
    if ((era === 'nge' || era === 'hybrid') && feature.ngeRemoved)
      return { v: 'na', note: 'Removed or replaced by the NGE, which this server builds on.', inferred: true };
  }
  const b = feature.base && feature.base[server.backend];
  if (b) {
    const bl = (feat.baselines || {})[server.backend] || {};
    return { v: b, note: bl.note, base: true, inferred: true };
  }
  return { v: 'unknown' };
}

// Yes/no groups: whatever the server has is its own work, so show a plain tick or cross.
export function displayCell(group, c) {
  if (!group.yesno) return c;
  return { ...c, v: c.v === 'stock' || c.v === 'custom' ? 'yes' : c.v === 'no' ? 'nope' : c.v };
}

export const mark = { stock: '✓', custom: '★', partial: '◐', no: '✕', planned: '…', na: '·', unknown: '', yes: '✓', nope: '✕' };
export const vLabel = { stock: 'Stock', custom: 'Custom', partial: 'Partial', no: 'Missing', planned: 'Planned', na: 'Not this era', unknown: 'Unknown', yes: 'Yes', nope: 'No' };
