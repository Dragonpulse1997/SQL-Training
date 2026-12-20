# SQL for Life Sciences

Interactive SQL practice dashboard built on a clinical trials and pharma sales database. 34 questions take you from your first `SELECT` to window functions, with hints, plain-English explanations, and instant answer checking. Everything runs in your browser.

## What's inside

- **34 graded questions** in three levels
  - **Beginner (10):** SELECT, WHERE, ORDER BY, LIMIT, AND/OR/IN, IS NULL, DISTINCT, LIKE, BETWEEN, calculated columns
  - **Intermediate (12):** COUNT, GROUP BY, AVG/ROUND, HAVING, INNER and LEFT JOIN, multi-table joins, CASE, COALESCE, date functions, conditional aggregation, percentages
  - **Advanced (12):** subqueries, CTEs, NOT EXISTS, pivoting with MAX(CASE), ROW_NUMBER, RANK, running totals, LAG, top-N per group, moving averages, and a full safety-signal analysis
- **For every question:** "What this does" (the function explained) and "How to think about it" (the reasoning pattern), plus 2 step-by-step hints and a model solution
- **Smart answer checking:** your result is compared with the expected one, and the app tells you *what* is off: wrong column count, too many or too few rows (with likely causes), wrong order, or wrong values
- **Friendly error messages:** SQL errors are explained in plain English (misspelled column, ambiguous column, aggregate in WHERE, etc.)
- **Expected output preview**, so you know what you're aiming for
- **Schema browser** with row counts, column types, table notes, and one-click previews
- **Sandbox** for free practice, including INSERT/UPDATE, with a reset button
- **Learn page:** a 6-step method for any SQL question, a database diagram, and a 22-card SQL reference
- **Progress tracking** saved in your browser. Questions solved after viewing the solution are tracked separately, so the progress bar stays honest.

## The database

A fictional pharma company. All names and numbers are made up. The data is generated from a fixed seed, so it is identical for everyone and answers never change.

| Table | Rows | What it holds |
|---|---|---|
| `drugs` | 8 | Drug, therapeutic area, manufacturer, approval year (NULL if not approved) |
| `trials` | 12 | Phase, indication, status, dates, target enrollment |
| `sites` | 10 | Trial sites in India, USA, UK, Germany, Brazil, Japan |
| `patients` | 420 | Sex, birth year, country, BMI (some NULL) |
| `enrollments` | 501 | Patient × trial × site, arm (Treatment/Placebo), completion, dropout reason |
| `adverse_events` | 550 | Event term, severity, serious, related to drug, onset date |
| `lab_results` | 5,580 | ALT, creatinine, hemoglobin at weeks 0, 4, 8, 12 |
| `sales` | 576 | Monthly units and revenue by region, 2023–2024 |

The data has realistic patterns to discover: more adverse events on treatment than placebo, higher ALT drift on treatment, terminated trials with high dropout, a seasonal respiratory drug, and one drug with no trials (for LEFT JOIN practice).

## Run it

The SQL engine is WebAssembly, so the page must be served over HTTP (opening the file directly won't work):

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Or deploy on **GitHub Pages**: repo **Settings → Pages → Deploy from a branch → `main` / `(root)` → Save**.

## Tests

```bash
npm install
npm test
```

Tests check that the data is deterministic, every model solution runs and returns rows, the checker accepts equivalent answers written differently, and the checker catches common mistakes (INNER instead of LEFT JOIN, COUNT(*) instead of COUNT(col), wrong sort order, integer division).

## Add a question

Add an object to `js/questions.js`:

```js
{
  id: 'i13', level: 'Intermediate', topic: 'GROUP BY',
  title: 'Short title',
  task: 'What to return, including exact columns.',
  what: 'What the SQL feature does.',
  think: 'How to reason about this kind of question.',
  hints: ['Gentle nudge', 'Stronger nudge'],
  solution: 'SELECT ...;',
  ordered: false   // true if row order matters
}
```

Then run `npm test`.

## Notes

- Uses **SQLite** syntax (via [sql.js](https://github.com/sql-js/sql.js), MIT licensed, bundled in `vendor/`). Date functions differ slightly in other databases (PostgreSQL, SQL Server, Snowflake); the explanations point this out where relevant.
- Practice mode is read-only. Use the Sandbox to try statements that change data.

## Project structure

```
index.html          Layout
style.css           Styles (light + dark)
js/data.js          Seeded generator for the fictional database
js/questions.js     Questions, hints, explanations, SQL reference
js/checker.js       Compares your result with the expected one
js/app.js           UI: practice, sandbox, learn, schema browser, progress
vendor/             sql.js (SQLite compiled to WebAssembly)
tests/              Node test suite
```

## License

MIT. sql.js is MIT licensed (see `vendor/SQLJS-LICENSE`).
