/* Compares a learner's query result with the expected result and explains differences. */
(function (root) {
  'use strict';

  function norm(v) {
    if (v === null || v === undefined) return 'NULL';
    if (typeof v === 'number') return String(Math.round(v * 100) / 100);
    const n = Number(v);
    if (v !== '' && !Number.isNaN(n) && /^-?\d+(\.\d+)?$/.test(String(v).trim())) return String(Math.round(n * 100) / 100);
    return String(v);
  }
  const rowKey = r => r.map(norm).join('\u241F');

  /** res: { columns: [], values: [[...]] } or null for no rows. */
  function compare(user, expected, ordered) {
    const u = user || { columns: [], values: [] };
    const e = expected || { columns: [], values: [] };
    if (!u.columns.length && e.values.length) return { ok: false, reason: 'Your query returned no rows. Expected ' + e.values.length + ' row(s).' };
    if (u.columns.length !== e.columns.length) {
      return { ok: false, reason: 'You returned ' + u.columns.length + ' column(s); expected ' + e.columns.length + ' (' + e.columns.join(', ') + ').' };
    }
    if (u.values.length !== e.values.length) {
      const hint = u.values.length > e.values.length ? 'Too many rows: check your WHERE / JOIN conditions, or a missing GROUP BY or LIMIT.' : 'Too few rows: a filter may be too strict, or an INNER JOIN may be dropping rows.';
      return { ok: false, reason: 'You returned ' + u.values.length + ' row(s); expected ' + e.values.length + '. ' + hint };
    }
    const uk = u.values.map(rowKey), ek = e.values.map(rowKey);
    if (ordered) {
      const sameSet = uk.slice().sort().join('\n') === ek.slice().sort().join('\n');
      if (uk.join('\n') === ek.join('\n')) return { ok: true };
      if (sameSet) return { ok: false, reason: 'The right rows, but in the wrong order. Check your ORDER BY.' };
    } else if (uk.slice().sort().join('\n') === ek.slice().sort().join('\n')) {
      return { ok: true };
    }
    // Same columns in a different order?
    const sortCells = k => k.split('\u241F').sort().join('\u241F');
    if (uk.map(sortCells).sort().join('\n') === ek.map(sortCells).sort().join('\n')) {
      return { ok: false, reason: 'The values look right but the columns are in a different order. Expected: ' + e.columns.join(', ') + '.' };
    }
    return { ok: false, reason: 'Same shape (' + e.values.length + ' rows × ' + e.columns.length + ' columns), but some values differ. Check rounding, NULL handling, and your conditions.' };
  }

  const api = { compare, norm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Checker = api;
})(typeof self !== 'undefined' ? self : this);
