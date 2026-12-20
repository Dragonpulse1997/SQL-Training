// Run with: npm install && node --test
const test = require('node:test');
const assert = require('node:assert');
const initSqlJs = require('sql.js');
const { buildSQL } = require('../js/data.js');
const { QUESTIONS } = require('../js/questions.js');
const Checker = require('../js/checker.js');

let db;
test.before(async () => {
  const SQL = await initSqlJs();
  db = new SQL.Database();
  db.exec(buildSQL());
});
const run = sql => { const r = db.exec(sql); return r.length ? r[r.length - 1] : { columns: [], values: [] }; };

test('data is deterministic', () => {
  assert.strictEqual(buildSQL(), buildSQL());
});

test('question ids are unique and levels are valid', () => {
  const ids = new Set();
  for (const q of QUESTIONS) {
    assert.ok(!ids.has(q.id), q.id); ids.add(q.id);
    assert.ok(['Beginner', 'Intermediate', 'Advanced'].includes(q.level), q.id);
    assert.ok(q.hints.length >= 2 && q.what && q.think && q.task, q.id);
  }
});

test('every solution runs and returns rows', () => {
  for (const q of QUESTIONS) {
    const r = run(q.solution);
    assert.ok(r.values.length > 0, q.id + ' returned no rows');
    assert.ok(Checker.compare(r, r, q.ordered).ok, q.id);
  }
});

test('checker accepts equivalent answers', () => {
  const q = QUESTIONS.find(x => x.id === 'i07');
  const alt = run('SELECT d.drug_name, (SELECT COUNT(*) FROM trials t WHERE t.drug_id = d.drug_id) FROM drugs d;');
  assert.ok(Checker.compare(alt, run(q.solution), q.ordered).ok);
  const q2 = QUESTIONS.find(x => x.id === 'i12');
  const alt2 = run('SELECT trial_id, COUNT(*), ROUND(100.0 * AVG(completed), 1) FROM enrollments GROUP BY trial_id ORDER BY trial_id DESC;');
  assert.ok(Checker.compare(alt2, run(q2.solution), q2.ordered).ok);
});

test('checker catches common mistakes', () => {
  const q = QUESTIONS.find(x => x.id === 'i07');
  const inner = run('SELECT d.drug_name, COUNT(t.trial_id) FROM drugs d JOIN trials t ON d.drug_id = t.drug_id GROUP BY d.drug_name;');
  const r1 = Checker.compare(inner, run(q.solution), false);
  assert.ok(!r1.ok && /Too few rows/.test(r1.reason));
  const countStar = run('SELECT d.drug_name, COUNT(*) FROM drugs d LEFT JOIN trials t ON d.drug_id = t.drug_id GROUP BY d.drug_name;');
  assert.ok(!Checker.compare(countStar, run(q.solution), false).ok);
  const q2 = QUESTIONS.find(x => x.id === 'i02');
  const unsorted = run('SELECT country, COUNT(*) FROM patients GROUP BY country ORDER BY country;');
  assert.ok(/wrong order/.test(Checker.compare(unsorted, run(q2.solution), true).reason));
  const intDiv = run('SELECT trial_id, COUNT(*), 100 * SUM(completed) / COUNT(*) FROM enrollments GROUP BY trial_id;');
  assert.ok(!Checker.compare(intDiv, run(QUESTIONS.find(x => x.id === 'i12').solution), false).ok);
});

test('key data features the questions rely on', () => {
  assert.strictEqual(run("SELECT COUNT(*) FROM drugs WHERE approval_year IS NULL").values[0][0], 2);
  assert.strictEqual(run("SELECT COUNT(*) FROM drugs d LEFT JOIN trials t ON d.drug_id = t.drug_id WHERE t.trial_id IS NULL").values[0][0], 1);
  assert.ok(run("SELECT COUNT(*) FROM patients WHERE bmi IS NULL").values[0][0] > 0);
  assert.ok(run("SELECT COUNT(*) FROM (SELECT trial_id FROM trials t JOIN drugs d USING (drug_id) WHERE therapeutic_area = 'Oncology')").values[0][0] >= 2);
});
