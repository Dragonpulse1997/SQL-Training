/* UI for SQL for Life Sciences. Depends on initSqlJs, LSData, QUESTIONS, REFERENCE, Checker. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const KEY = 'sql-ls-progress-v1';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let SQL, db;                 // practice DB (rebuilt if a query changes data)
  let sbdb;                    // sandbox DB
  const expectedCache = {};
  let idx = 0;
  let P = load();

  function load() {
    try { return Object.assign({ solved: {}, peeked: {}, drafts: {}, hints: {}, current: 0 }, JSON.parse(localStorage.getItem(KEY))); }
    catch (e) { return { solved: {}, peeked: {}, drafts: {}, hints: {}, current: 0 }; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { /* storage blocked */ } }

  // ---------- database ----------
  function freshDb() { const d = new SQL.Database(); d.exec(LSData.buildSQL()); return d; }
  const WRITE_RE = /\b(insert|update|delete|drop|alter|create|replace|attach|detach|pragma|vacuum)\b/i;

  /** Run SQL; returns { result, error, ms }. result = last statement's result set. */
  function runOn(database, sql) {
    const t0 = performance.now();
    try {
      const res = database.exec(sql);
      return { result: res.length ? res[res.length - 1] : null, ms: performance.now() - t0 };
    } catch (e) {
      return { error: e.message, ms: performance.now() - t0 };
    }
  }

  function expectedFor(q) {
    if (!expectedCache[q.id]) expectedCache[q.id] = runOn(db, q.solution).result;
    return expectedCache[q.id];
  }

  // ---------- rendering helpers ----------
  function renderTable(target, res, maxRows) {
    if (!res || !res.columns.length) { target.innerHTML = '<p class="empty">No rows returned.</p>'; return; }
    const rows = res.values.slice(0, maxRows || 500);
    let html = '<div class="tablewrap"><table class="res"><thead><tr>' + res.columns.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>';
    rows.forEach(r => {
      html += '<tr>' + r.map(v => v === null ? '<td class="null">NULL</td>' : typeof v === 'number' ? '<td class="num">' + esc(Number.isInteger(v) ? v : Math.round(v * 10000) / 10000) + '</td>' : '<td>' + esc(v) + '</td>').join('') + '</tr>';
    });
    html += '</tbody></table></div>';
    if (res.values.length > rows.length) html += '<p class="empty">Showing first ' + rows.length + ' of ' + res.values.length + ' rows.</p>';
    target.innerHTML = html;
  }

  function friendlyError(msg) {
    const tips = [
      [/no such column: (\S+)/i, m => 'There is no column called ' + m[1] + '. Check the spelling in the schema panel, and whether you need a table alias (e.g. t.' + m[1].split('.').pop() + ').'],
      [/no such table: (\S+)/i, m => 'There is no table called ' + m[1] + '. Table names are in the schema panel on the right.'],
      [/ambiguous column name: (\S+)/i, m => m[1] + ' exists in more than one joined table. Put the table alias in front, e.g. e.' + m[1] + '.'],
      [/near "(.+?)": syntax error/i, m => 'SQL could not understand the text near "' + m[1] + '". Look for a missing comma, a missing quote, or a keyword in the wrong place.'],
      [/misuse of aggregate/i, () => 'An aggregate (COUNT, SUM, AVG…) is used where it is not allowed. Filters on aggregates go in HAVING, not WHERE.'],
      [/incomplete input/i, () => 'The query ends too early. Check for an unclosed bracket or quote.'],
      [/unrecognized token/i, () => 'There is a stray character, often an unclosed quote. Text values need single quotes: \'India\'.']
    ];
    for (const [re, fn] of tips) { const m = msg.match(re); if (m) return fn(m); }
    return '';
  }

  function showFeedback(cls, title, body) {
    const f = $('feedback');
    f.className = 'feedback ' + cls;
    f.innerHTML = '<strong>' + esc(title) + '</strong>' + (body ? '<div>' + body + '</div>' : '');
  }

  // ---------- question list ----------
  function renderList() {
    const levels = ['Beginner', 'Intermediate', 'Advanced'];
    const box = $('qlist');
    box.innerHTML = '';
    levels.forEach(lv => {
      const qs = QUESTIONS.map((q, i) => [q, i]).filter(([q]) => q.level === lv);
      const solved = qs.filter(([q]) => P.solved[q.id] && !P.peeked[q.id]).length;
      const block = document.createElement('div');
      block.className = 'level-block';
      block.innerHTML = '<div class="level-head ' + lv + '"><span>' + lv + '</span><span>' + solved + '/' + qs.length + '</span></div>';
      qs.forEach(([q, i]) => {
        const b = document.createElement('button');
        b.className = 'qbtn' + (i === idx ? ' current' : '') + (P.solved[q.id] ? ' solved' : '') + (P.peeked[q.id] ? ' peeked' : '');
        if (P.solved[q.id] && P.peeked[q.id]) b.title = 'Solved after viewing the solution: try it again from scratch';
        b.innerHTML = '<span class="st">' + (P.solved[q.id] ? '✓' : '') + '</span><span>' + esc(q.title) + '</span>';
        if (!b.title) b.title = q.topic;
        b.addEventListener('click', () => openQuestion(i));
        block.appendChild(b);
      });
      box.appendChild(block);
    });
    const n = QUESTIONS.filter(q => P.solved[q.id] && !P.peeked[q.id]).length;
    const peekedSolved = QUESTIONS.filter(q => P.solved[q.id] && P.peeked[q.id]).length;
    $('progress-label').textContent = n + ' / ' + QUESTIONS.length + ' solved on your own' + (peekedSolved ? ' (+' + peekedSolved + ' with solution)' : '');
    $('progress-bar').style.width = (100 * n / QUESTIONS.length) + '%';
  }

  // ---------- question view ----------
  function openQuestion(i) {
    saveDraft();
    idx = Math.max(0, Math.min(QUESTIONS.length - 1, i));
    P.current = idx; save();
    const q = QUESTIONS[idx];
    $('q-level').textContent = q.level; $('q-level').className = 'pill ' + q.level;
    $('q-topic').textContent = q.topic;
    $('q-num').textContent = 'Question ' + (idx + 1) + ' of ' + QUESTIONS.length;
    $('q-title').textContent = q.title;
    $('q-task').innerHTML = q.task;
    $('q-what').innerHTML = q.what;
    $('q-think').innerHTML = q.think;
    $('editor').value = P.drafts[q.id] ? P.drafts[q.id] : '-- Write your query here\n';
    shownId = q.id;
    $('feedback').className = 'feedback hidden';
    $('expected').className = 'card hidden';
    $('solution').className = 'solution hidden';
    $('result').innerHTML = '<p class="empty">Run a query to see results.</p>';
    $('result-meta').textContent = '';
    renderHints();
    $('btn-prev').disabled = idx === 0;
    $('btn-next').disabled = idx === QUESTIONS.length - 1;
    renderList();
    if (P.solved[q.id]) showFeedback('ok', 'Already solved ✓', 'Your last correct query is in the editor. Try writing it a different way for extra practice.');
    window.scrollTo({ top: 0 });
  }

  function renderHints() {
    const q = QUESTIONS[idx];
    const shown = P.hints[q.id] || 0;
    $('hints').innerHTML = q.hints.slice(0, shown).map(h => '<li>' + esc(h) + '</li>').join('');
    const left = q.hints.length - shown;
    $('btn-hint').textContent = left ? 'Hint (' + left + ' left)' : 'No more hints';
    $('btn-hint').disabled = !left;
  }

  let shownId = null;           // question currently in the editor; null until the first one opens
  function saveDraft() {
    const q = QUESTIONS[idx];
    if (q && shownId === q.id) { P.drafts[q.id] = $('editor').value; save(); }
  }

  function guardWrite(sql) {
    if (WRITE_RE.test(sql.replace(/'[^']*'/g, '').replace(/--.*$/gm, ''))) {
      showFeedback('bad', 'Read-only in practice mode', 'Practice questions only need SELECT queries. Use the Sandbox tab to experiment with INSERT, UPDATE or CREATE.');
      return false;
    }
    return true;
  }

  function runPractice() {
    const sql = $('editor').value;
    saveDraft();
    if (!guardWrite(sql)) return null;
    const r = runOn(db, sql);
    if (r.error) {
      showFeedback('err', 'SQL error', esc(r.error) + (friendlyError(r.error) ? '<br><br><span style="font-family:system-ui">' + esc(friendlyError(r.error)) + '</span>' : ''));
      $('result').innerHTML = '';
      $('result-meta').textContent = '';
      return null;
    }
    $('feedback').className = 'feedback hidden';
    renderTable($('result'), r.result);
    $('result-meta').textContent = (r.result ? r.result.values.length : 0) + ' rows · ' + r.ms.toFixed(0) + ' ms';
    return r;
  }

  function check() {
    const r = runPractice();
    if (!r) return;
    const q = QUESTIONS[idx];
    const cmp = Checker.compare(r.result, expectedFor(q), q.ordered);
    if (cmp.ok) {
      const firstTime = !P.solved[q.id];
      P.solved[q.id] = true; save(); renderList();
      const used = (P.hints[q.id] || 0);
      showFeedback('ok', 'Correct! ' + (firstTime ? '🎉' : ''),
        (used ? 'Solved with ' + used + ' hint' + (used > 1 ? 's' : '') + '. ' : 'Solved with no hints. ') +
        (P.peeked[q.id] ? 'You looked at the solution, so try this one again from scratch later. ' : '') +
        (idx < QUESTIONS.length - 1 ? 'Press Next → when ready.' : 'That was the last question. Well done!'));
    } else {
      showFeedback('bad', 'Not quite yet', esc(cmp.reason) + ' <br><span class="muted small">Tip: click "Expected output" to compare.</span>');
    }
  }

  function toggleExpected() {
    const box = $('expected');
    if (!box.classList.contains('hidden')) { box.className = 'card hidden'; return; }
    const q = QUESTIONS[idx];
    const e = expectedFor(q);
    box.className = 'card';
    box.innerHTML = '<div class="results-head"><span>Expected output</span><span class="muted small">' + e.values.length + ' rows · columns: ' + esc(e.columns.join(', ')) + (q.ordered ? ' · order matters' : ' · any row order') + '</span></div><div id="exp-table"></div>';
    renderTable($('exp-table'), e, 8);
  }

  function showSolution() {
    const q = QUESTIONS[idx];
    if (!P.solved[q.id] && !confirm('Show the solution? Try at least one more hint first. You learn more by struggling a little.')) return;
    if (!P.solved[q.id]) { P.peeked[q.id] = true; save(); renderList(); }
    const box = $('solution');
    box.className = 'solution';
    box.innerHTML = '<strong>Model solution</strong><pre>' + esc(formatSQL(q.solution)) + '</pre><button class="btn ghost use">Copy into editor</button>';
    box.querySelector('.use').addEventListener('click', () => { $('editor').value = formatSQL(q.solution); saveDraft(); });
  }

  /** Light formatter: new line before main keywords so solutions are readable. */
  function formatSQL(sql) {
    return sql
      .replace(/\s+(FROM|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT|LEFT JOIN|JOIN)\s+/g, '\n$1 ')
      .replace(/\),\s*(\w+) AS \(/g, '),\n$1 AS (')
      .replace(/\)\s+SELECT\s/g, ')\nSELECT ')
      .replace(/\s+AND\s+(?![^(]*\))/g, '\n  AND ');
  }

  // ---------- schema panel ----------
  function renderSchema(targetId, onPeek) {
    const box = $(targetId);
    box.innerHTML = '<h2>Tables</h2>';
    const tables = runOn(db, "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY rowid").result.values.map(r => r[0]);
    tables.forEach((t, i) => {
      const cols = runOn(db, 'PRAGMA table_info(' + t + ')').result.values;
      const n = runOn(db, 'SELECT COUNT(*) FROM ' + t).result.values[0][0];
      const d = document.createElement('details');
      d.className = 'tbl';
      if (i < 0) d.open = true;
      d.innerHTML = '<summary><span>' + t + '</span><span class="n">' + n.toLocaleString() + ' rows</span></summary><div class="body"><p class="note">' + esc(LSData.TABLE_NOTES[t] || '') + '</p><ul>' +
        cols.map(c => '<li><b>' + esc(c[1]) + '</b><span>' + esc(c[2] || '') + (c[5] ? ' · key' : '') + '</span></li>').join('') +
        '</ul><button class="btn ghost peek">Preview 10 rows</button></div>';
      d.querySelector('.peek').addEventListener('click', () => onPeek('SELECT * FROM ' + t + ' LIMIT 10;'));
      box.appendChild(d);
    });
  }

  // ---------- sandbox ----------
  function runSandbox() {
    const r = runOn(sbdb, $('sandbox-editor').value);
    if (r.error) {
      $('sb-result').innerHTML = '<div class="feedback err"><strong>SQL error</strong>' + esc(r.error) + (friendlyError(r.error) ? '<br><br>' + esc(friendlyError(r.error)) : '') + '</div>';
      $('sb-meta').textContent = '';
      return;
    }
    renderTable($('sb-result'), r.result);
    $('sb-meta').textContent = (r.result ? r.result.values.length : 0) + ' rows · ' + r.ms.toFixed(0) + ' ms';
  }

  // ---------- editor keys ----------
  function wireEditor(ta, onRun) {
    ta.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onRun(); }
      else if (e.key === 'Tab' && !e.shiftKey) {
        e.preventDefault();
        const s = ta.selectionStart;
        ta.setRangeText('  ', s, ta.selectionEnd, 'end');
      }
    });
  }

  // ---------- nav ----------
  function showView(name) {
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === name));
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
  }

  async function init() {
    try {
      SQL = await initSqlJs({ locateFile: f => 'vendor/' + f });
    } catch (e) {
      const l = $('loading');
      l.className = 'loading error';
      l.innerHTML = 'Could not load the SQL engine. If you opened this file directly from your computer, run a local web server instead:<br><code>python3 -m http.server 8000</code> and open http://localhost:8000';
      return;
    }
    db = freshDb(); sbdb = freshDb();
    $('loading').remove();

    document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => showView(t.dataset.view)));
    $('btn-run').addEventListener('click', runPractice);
    $('btn-check').addEventListener('click', check);
    $('btn-hint').addEventListener('click', () => { const q = QUESTIONS[idx]; P.hints[q.id] = Math.min(q.hints.length, (P.hints[q.id] || 0) + 1); save(); renderHints(); });
    $('btn-expected').addEventListener('click', toggleExpected);
    $('btn-solution').addEventListener('click', showSolution);
    $('btn-prev').addEventListener('click', () => openQuestion(idx - 1));
    $('btn-next').addEventListener('click', () => openQuestion(idx + 1));
    $('editor').addEventListener('input', () => { clearTimeout(saveDraft.t); saveDraft.t = setTimeout(saveDraft, 400); });
    wireEditor($('editor'), runPractice);
    wireEditor($('sandbox-editor'), runSandbox);
    $('sb-run').addEventListener('click', runSandbox);
    $('sb-reset').addEventListener('click', () => { sbdb.close(); sbdb = freshDb(); $('sb-result').innerHTML = '<p class="empty">Database reset to the original data.</p>'; $('sb-meta').textContent = ''; });

    renderSchema('schema-practice', sql => { $('editor').value = sql; runPractice(); });
    renderSchema('schema-sandbox', sql => { $('sandbox-editor').value = sql; runSandbox(); });
    $('reference').innerHTML = REFERENCE.map(([t, d]) => '<div class="card"><h3>' + esc(t) + '</h3><p>' + esc(d) + '</p></div>').join('');

    openQuestion(P.current || 0);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
