/* Practice questions, beginner -> advanced.
   Each answer is checked by running the solution and comparing result sets.
   ordered: true means row order matters (the task asks for a sort). */
(function (root) {
  'use strict';

  const Q = [
    /* ===================== BEGINNER ===================== */
    {
      id: 'b01', level: 'Beginner', topic: 'SELECT *',
      title: 'Look at the drug list',
      task: 'Show every column and every row of the <code>drugs</code> table.',
      what: '<code>SELECT</code> picks which columns to show. <code>*</code> means "all columns". <code>FROM</code> says which table to read.',
      think: 'When you meet a new table, always start here. Look at the columns and a few rows before writing anything clever.',
      hints: ['The query has only two parts: SELECT ... FROM ...', 'SELECT * FROM table_name;'],
      solution: 'SELECT * FROM drugs;', ordered: false
    },
    {
      id: 'b02', level: 'Beginner', topic: 'SELECT columns',
      title: 'Pick only the columns you need',
      task: 'Show <code>patient_id</code>, <code>sex</code> and <code>birth_year</code> for all patients.',
      what: 'List column names after <code>SELECT</code>, separated by commas. Only those columns come back, in that order.',
      think: 'Real tables can have hundreds of columns. Asking only for what you need makes results readable and queries faster.',
      hints: ['Replace * with a list of column names.', 'SELECT col1, col2, col3 FROM patients;'],
      solution: 'SELECT patient_id, sex, birth_year FROM patients;', ordered: false
    },
    {
      id: 'b03', level: 'Beginner', topic: 'WHERE',
      title: 'Filter rows: patients from India',
      task: 'Show all columns for patients whose <code>country</code> is India.',
      what: '<code>WHERE</code> keeps only rows where the condition is true. Text values go in single quotes: <code>\'India\'</code>.',
      think: 'Read it as a sentence: "give me rows FROM patients WHERE country is India". SELECT chooses columns; WHERE chooses rows.',
      hints: ['Add a WHERE clause after FROM.', "Text needs single quotes: WHERE country = 'India'"],
      solution: "SELECT * FROM patients WHERE country = 'India';", ordered: false
    },
    {
      id: 'b04', level: 'Beginner', topic: 'ORDER BY, LIMIT',
      title: 'The 3 most recently approved drugs',
      task: 'Show <code>drug_name</code> and <code>approval_year</code> for the 3 most recently approved drugs, newest first.',
      what: '<code>ORDER BY col DESC</code> sorts from highest to lowest (<code>ASC</code>, the default, is lowest first). <code>LIMIT n</code> keeps only the first n rows.',
      think: '"Top N" questions are almost always ORDER BY + LIMIT. Sort first, then cut. Note that NULLs (unapproved drugs) sort last when you use DESC in SQLite.',
      hints: ['Sort by approval_year from newest to oldest.', 'ORDER BY approval_year DESC LIMIT 3'],
      solution: 'SELECT drug_name, approval_year FROM drugs ORDER BY approval_year DESC LIMIT 3;', ordered: true
    },
    {
      id: 'b05', level: 'Beginner', topic: 'AND, OR, IN',
      title: 'Phase 3 trials that have ended',
      task: 'Show all columns for trials that are in <code>Phase 3</code> <b>and</b> have a status of either Completed or Terminated.',
      what: '<code>AND</code> needs both conditions true; <code>OR</code> needs at least one. <code>IN (a, b)</code> is a short way to write <code>= a OR = b</code>.',
      think: 'Mixing AND with OR is a classic trap: AND is applied before OR. Use IN or brackets to say exactly what you mean.',
      hints: ["Two conditions: phase = 'Phase 3' AND status ...", "status IN ('Completed', 'Terminated')"],
      solution: "SELECT * FROM trials WHERE phase = 'Phase 3' AND status IN ('Completed', 'Terminated');", ordered: false
    },
    {
      id: 'b06', level: 'Beginner', topic: 'IS NULL',
      title: 'Drugs still in development',
      task: 'Show the <code>drug_name</code> of drugs that have no approval year yet.',
      what: '<code>NULL</code> means "unknown / missing". You must test it with <code>IS NULL</code> or <code>IS NOT NULL</code>. <code>= NULL</code> never matches anything.',
      think: 'Every time a column can be empty, ask yourself how NULLs affect your answer. This is one of the most common sources of wrong numbers.',
      hints: ['approval_year is NULL for unapproved drugs.', 'WHERE approval_year IS NULL'],
      solution: 'SELECT drug_name FROM drugs WHERE approval_year IS NULL;', ordered: false
    },
    {
      id: 'b07', level: 'Beginner', topic: 'DISTINCT',
      title: 'Which therapeutic areas exist?',
      task: 'List each <code>therapeutic_area</code> once, with no repeats.',
      what: '<code>SELECT DISTINCT</code> removes duplicate rows from the result.',
      think: 'Use DISTINCT to explore which values a column can take. If you find yourself adding DISTINCT to "fix" duplicate rows after a join, stop and check the join instead.',
      hints: ['Put DISTINCT right after SELECT.', 'SELECT DISTINCT therapeutic_area FROM drugs;'],
      solution: 'SELECT DISTINCT therapeutic_area FROM drugs;', ordered: false
    },
    {
      id: 'b08', level: 'Beginner', topic: 'LIKE',
      title: 'Find cancer trials by text',
      task: 'Show <code>trial_id</code> and <code>indication</code> for trials whose indication contains the word <code>Cancer</code>.',
      what: '<code>LIKE</code> matches text patterns. <code>%</code> means "any characters (including none)". <code>\'%Cancer%\'</code> means "Cancer anywhere".',
      think: 'Useful when data is free text. In SQLite LIKE ignores upper/lower case for English letters; in other databases it may not.',
      hints: ['Use WHERE indication LIKE ...', "'%Cancer%' matches Cancer anywhere in the text."],
      solution: "SELECT trial_id, indication FROM trials WHERE indication LIKE '%Cancer%';", ordered: false
    },
    {
      id: 'b09', level: 'Beginner', topic: 'BETWEEN, dates',
      title: 'Enrollments during 2023',
      task: 'Show all columns for enrollments with an <code>enroll_date</code> in the year 2023.',
      what: '<code>BETWEEN a AND b</code> includes both ends. Dates here are text like <code>\'2023-05-17\'</code>, which sort correctly as text because the year comes first.',
      think: 'Always check how dates are stored. Year-month-day text works with comparisons. Other formats (like 17/05/2023) do not.',
      hints: ["WHERE enroll_date BETWEEN '...' AND '...'", "BETWEEN '2023-01-01' AND '2023-12-31'"],
      solution: "SELECT * FROM enrollments WHERE enroll_date BETWEEN '2023-01-01' AND '2023-12-31';", ordered: false
    },
    {
      id: 'b10', level: 'Beginner', topic: 'Calculated columns, AS',
      title: 'Patient age in 2024',
      task: 'Show <code>patient_id</code> and their age in 2024 as a column named <code>age_2024</code> (2024 minus birth_year).',
      what: 'You can do arithmetic in SELECT: <code>+ - * /</code>. <code>AS name</code> gives the result column a readable name (an alias).',
      think: 'SELECT is not only for existing columns. Build what you need from them. Always name calculated columns so others can read the output.',
      hints: ['2024 - birth_year', 'SELECT patient_id, 2024 - birth_year AS age_2024 FROM patients;'],
      solution: 'SELECT patient_id, 2024 - birth_year AS age_2024 FROM patients;', ordered: false
    },

    /* ===================== INTERMEDIATE ===================== */
    {
      id: 'i01', level: 'Intermediate', topic: 'COUNT',
      title: 'How many patients?',
      task: 'Return one number: the total number of patients.',
      what: '<code>COUNT(*)</code> counts rows. <code>COUNT(col)</code> counts rows where col is <i>not</i> NULL. <code>COUNT(DISTINCT col)</code> counts unique values.',
      think: 'Aggregate functions turn many rows into one. Know which COUNT you need: rows, non-missing values, or unique values.',
      hints: ['Use an aggregate function on the patients table.', 'SELECT COUNT(*) FROM patients;'],
      solution: 'SELECT COUNT(*) FROM patients;', ordered: false
    },
    {
      id: 'i02', level: 'Intermediate', topic: 'GROUP BY',
      title: 'Patients per country',
      task: 'Show each <code>country</code> and its number of patients, largest first.',
      what: '<code>GROUP BY col</code> makes one group per value. Aggregates like COUNT then work per group instead of over the whole table.',
      think: 'Translate "per X" or "by X" in a question into GROUP BY X. Every column in SELECT must either be in GROUP BY or inside an aggregate.',
      hints: ['GROUP BY country, and COUNT(*) per group.', 'Then ORDER BY the count DESC.'],
      solution: 'SELECT country, COUNT(*) AS patients FROM patients GROUP BY country ORDER BY patients DESC;', ordered: true
    },
    {
      id: 'i03', level: 'Intermediate', topic: 'AVG, ROUND',
      title: 'Average BMI by sex',
      task: 'Show <code>sex</code> and the average BMI for each, rounded to 1 decimal place.',
      what: '<code>AVG(col)</code> is the mean. It <b>ignores NULLs</b>, so patients without a BMI are left out, not counted as 0. <code>ROUND(x, 1)</code> rounds to 1 decimal.',
      think: 'Ask "what is the denominator?" AVG uses only non-missing values. That is usually right, but say so when you report the number.',
      hints: ['GROUP BY sex.', 'ROUND(AVG(bmi), 1)'],
      solution: 'SELECT sex, ROUND(AVG(bmi), 1) AS avg_bmi FROM patients GROUP BY sex;', ordered: false
    },
    {
      id: 'i04', level: 'Intermediate', topic: 'HAVING',
      title: 'Countries with more than 50 patients',
      task: 'Show <code>country</code> and patient count, but only for countries with more than 50 patients.',
      what: '<code>WHERE</code> filters rows <i>before</i> grouping. <code>HAVING</code> filters groups <i>after</i> grouping, so it can use aggregates like COUNT(*).',
      think: 'The order SQL runs in: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. If the filter needs an aggregate, it must go in HAVING.',
      hints: ['Start from the patients-per-country query.', 'Add HAVING COUNT(*) > 50 after GROUP BY.'],
      solution: 'SELECT country, COUNT(*) AS patients FROM patients GROUP BY country HAVING COUNT(*) > 50;', ordered: false
    },
    {
      id: 'i05', level: 'Intermediate', topic: 'INNER JOIN',
      title: 'Which drug is each trial testing?',
      task: 'Show <code>trial_id</code>, <code>phase</code> and <code>drug_name</code> for every trial.',
      what: '<code>JOIN ... ON</code> combines rows from two tables where the condition matches, usually a key like <code>drug_id</code>. Short table aliases (<code>t</code>, <code>d</code>) keep it readable.',
      think: 'Find the column the two tables share. trials.drug_id points to drugs.drug_id. That is your ON condition.',
      hints: ['FROM trials t JOIN drugs d ON ...', 'ON t.drug_id = d.drug_id'],
      solution: 'SELECT t.trial_id, t.phase, d.drug_name FROM trials t JOIN drugs d ON t.drug_id = d.drug_id;', ordered: false
    },
    {
      id: 'i06', level: 'Intermediate', topic: 'Multi-table JOIN',
      title: 'Enrollments per drug',
      task: 'Show each <code>drug_name</code> and its total number of enrollments, largest first. Only drugs with at least one enrollment.',
      what: 'You can chain joins: enrollments → trials → drugs. Each JOIN adds one table using the key that links it.',
      think: 'Draw the path: enrollments has trial_id; trials has drug_id; drugs has the name. Join along the path, then GROUP BY the name.',
      hints: ['enrollments e JOIN trials t ON e.trial_id = t.trial_id JOIN drugs d ON t.drug_id = d.drug_id', 'GROUP BY d.drug_name, COUNT(*), ORDER BY count DESC'],
      solution: 'SELECT d.drug_name, COUNT(*) AS enrollments FROM enrollments e JOIN trials t ON e.trial_id = t.trial_id JOIN drugs d ON t.drug_id = d.drug_id GROUP BY d.drug_name ORDER BY enrollments DESC;', ordered: true
    },
    {
      id: 'i07', level: 'Intermediate', topic: 'LEFT JOIN',
      title: 'Every drug and its number of trials, including zero',
      task: 'Show every <code>drug_name</code> and how many trials it has. Drugs with no trials must appear with 0.',
      what: '<code>LEFT JOIN</code> keeps every row from the left table even if nothing matches on the right. Missing right-side columns become NULL.',
      think: 'An INNER JOIN would silently drop the drug with no trials. When the question says "every" or "including zero", reach for LEFT JOIN, and count a right-side column (COUNT(t.trial_id)) so NULLs count as 0.',
      hints: ['FROM drugs d LEFT JOIN trials t ON ...', 'COUNT(t.trial_id), not COUNT(*): COUNT(*) would count 1 for the unmatched row.'],
      solution: 'SELECT d.drug_name, COUNT(t.trial_id) AS trials FROM drugs d LEFT JOIN trials t ON d.drug_id = t.drug_id GROUP BY d.drug_name;', ordered: false
    },
    {
      id: 'i08', level: 'Intermediate', topic: 'CASE',
      title: 'BMI categories',
      task: 'Count patients in each BMI category: <code>Underweight</code> (&lt;18.5), <code>Normal</code> (18.5 to &lt;25), <code>Overweight</code> (25 to &lt;30), <code>Obese</code> (30+), and <code>Unknown</code> (NULL). Show category and count.',
      what: '<code>CASE WHEN cond THEN x ... ELSE y END</code> is SQL\u2019s if/else. It checks conditions top to bottom and returns the first match.',
      think: 'Put the NULL check first and order ranges from low to high, so each WHEN only needs an upper bound.',
      hints: ["CASE WHEN bmi IS NULL THEN 'Unknown' WHEN bmi < 18.5 THEN 'Underweight' ...", 'Then GROUP BY that CASE expression (or its alias).'],
      solution: "SELECT CASE WHEN bmi IS NULL THEN 'Unknown' WHEN bmi < 18.5 THEN 'Underweight' WHEN bmi < 25 THEN 'Normal' WHEN bmi < 30 THEN 'Overweight' ELSE 'Obese' END AS bmi_category, COUNT(*) AS patients FROM patients GROUP BY bmi_category;", ordered: false
    },
    {
      id: 'i09', level: 'Intermediate', topic: 'COALESCE',
      title: 'Why did patients leave?',
      task: 'Count enrollments by dropout reason. Show <code>Did not drop out</code> instead of NULL. Columns: reason, count.',
      what: '<code>COALESCE(a, b)</code> returns the first value that is not NULL. Commonly used to replace NULLs with a label or 0.',
      think: 'NULL groups show up as an empty-looking row that confuses readers. Label them clearly.',
      hints: ["COALESCE(dropout_reason, 'Did not drop out')", 'GROUP BY that expression.'],
      solution: "SELECT COALESCE(dropout_reason, 'Did not drop out') AS reason, COUNT(*) AS n FROM enrollments GROUP BY reason;", ordered: false
    },
    {
      id: 'i10', level: 'Intermediate', topic: 'Date functions',
      title: 'Enrollments per year',
      task: 'Show the enrollment year and number of enrollments in that year, oldest year first.',
      what: 'In SQLite, <code>strftime(\'%Y\', date)</code> extracts the year as text (<code>%m</code> = month). Other databases use <code>EXTRACT(YEAR FROM date)</code> or <code>YEAR(date)</code>.',
      think: 'Time trends nearly always mean: convert the date to a period (year, month), then GROUP BY the period.',
      hints: ["strftime('%Y', enroll_date) AS year", 'GROUP BY year ORDER BY year'],
      solution: "SELECT strftime('%Y', enroll_date) AS year, COUNT(*) AS enrollments FROM enrollments GROUP BY year ORDER BY year;", ordered: true
    },
    {
      id: 'i11', level: 'Intermediate', topic: 'Conditional aggregation',
      title: 'Serious adverse events by arm',
      task: 'For each <code>arm</code> (Treatment / Placebo), show total adverse events and the number that are serious. Columns: arm, total_aes, serious_aes.',
      what: '<code>SUM(CASE WHEN cond THEN 1 ELSE 0 END)</code> counts only the rows that meet a condition, inside one GROUP BY. Since serious is already 0/1, <code>SUM(serious)</code> also works.',
      think: 'When you want several counts side by side (total, serious, severe...), do it in one query with conditional sums instead of several queries.',
      hints: ['Join adverse_events to enrollments to get the arm.', 'COUNT(*) AS total_aes, SUM(a.serious) AS serious_aes, GROUP BY e.arm'],
      solution: 'SELECT e.arm, COUNT(*) AS total_aes, SUM(a.serious) AS serious_aes FROM adverse_events a JOIN enrollments e ON a.enrollment_id = e.enrollment_id GROUP BY e.arm;', ordered: false
    },
    {
      id: 'i12', level: 'Intermediate', topic: 'Percentages',
      title: 'Completion rate per trial',
      task: 'For each <code>trial_id</code>, show enrolled patients and the % who completed, rounded to 1 decimal. Columns: trial_id, enrolled, completion_pct.',
      what: '<code>AVG()</code> of a 0/1 column gives the share of 1s. Multiply by <code>100.0</code>. The <code>.0</code> forces decimal maths; <code>100 * 3 / 4</code> with whole numbers can round down to an integer in SQL.',
      think: 'Integer division is a silent bug: 3 / 4 = 0 in many databases. Make one number a decimal before dividing.',
      hints: ['GROUP BY trial_id, COUNT(*) AS enrolled', 'ROUND(100.0 * AVG(completed), 1) or ROUND(100.0 * SUM(completed) / COUNT(*), 1)'],
      solution: 'SELECT trial_id, COUNT(*) AS enrolled, ROUND(100.0 * SUM(completed) / COUNT(*), 1) AS completion_pct FROM enrollments GROUP BY trial_id;', ordered: false
    },

    /* ===================== ADVANCED ===================== */
    {
      id: 'a01', level: 'Advanced', topic: 'Subquery with IN',
      title: 'Patients in oncology trials',
      task: 'Show the distinct <code>patient_id</code>s of patients enrolled in any trial of an <b>Oncology</b> drug. Use a subquery.',
      what: 'A subquery is a query inside another. <code>WHERE col IN (SELECT ...)</code> keeps rows whose value appears in the inner result.',
      think: 'Solve from the inside out: first find the Oncology trial_ids, then the patients in them. Test the inner query alone before wrapping it.',
      hints: ["Inner: SELECT t.trial_id FROM trials t JOIN drugs d ON t.drug_id = d.drug_id WHERE d.therapeutic_area = 'Oncology'", 'Outer: SELECT DISTINCT patient_id FROM enrollments WHERE trial_id IN (...)'],
      solution: "SELECT DISTINCT patient_id FROM enrollments WHERE trial_id IN (SELECT t.trial_id FROM trials t JOIN drugs d ON t.drug_id = d.drug_id WHERE d.therapeutic_area = 'Oncology');", ordered: false
    },
    {
      id: 'a02', level: 'Advanced', topic: 'Scalar subquery',
      title: 'Trials enrolling above average',
      task: 'Show <code>trial_id</code> and enrollment count for trials with more enrollments than the average trial.',
      what: 'A subquery that returns a single value can be used like a number. Here you first need counts per trial, then the average of those counts.',
      think: 'You need an aggregate of an aggregate (average of counts). That needs two levels: one query that counts, and one that averages.',
      hints: ['Counts: SELECT trial_id, COUNT(*) AS n FROM enrollments GROUP BY trial_id', 'HAVING COUNT(*) > (SELECT AVG(n) FROM (SELECT COUNT(*) AS n FROM enrollments GROUP BY trial_id))'],
      solution: 'SELECT trial_id, COUNT(*) AS n FROM enrollments GROUP BY trial_id HAVING COUNT(*) > (SELECT AVG(n) FROM (SELECT COUNT(*) AS n FROM enrollments GROUP BY trial_id));', ordered: false
    },
    {
      id: 'a03', level: 'Advanced', topic: 'CTE (WITH)',
      title: 'Adverse events per patient, by arm',
      task: 'For each trial and arm, show enrolled patients, total adverse events, and adverse events per patient (2 decimals). One row per trial and arm, with 0 if an arm had no events. Columns: trial_id, arm, patients, aes, aes_per_patient.',
      what: '<code>WITH name AS (SELECT ...)</code> creates a temporary named result (a CTE) you can use like a table in the main query. It makes multi-step logic readable.',
      think: 'Counting AEs and patients in one join double-counts patients (one row per AE). Count them separately in two CTEs, then join the CTEs. This "aggregate first, then join" pattern prevents many wrong numbers.',
      hints: ['CTE 1: patients per trial_id, arm from enrollments. CTE 2: AEs per trial_id, arm (join adverse_events to enrollments).', 'LEFT JOIN the two CTEs on trial_id and arm, use COALESCE(aes, 0), and divide with 1.0 *'],
      solution: 'WITH pts AS (SELECT trial_id, arm, COUNT(*) AS patients FROM enrollments GROUP BY trial_id, arm), ae AS (SELECT e.trial_id, e.arm, COUNT(*) AS aes FROM adverse_events a JOIN enrollments e ON a.enrollment_id = e.enrollment_id GROUP BY e.trial_id, e.arm) SELECT p.trial_id, p.arm, p.patients, COALESCE(ae.aes, 0) AS aes, ROUND(1.0 * COALESCE(ae.aes, 0) / p.patients, 2) AS aes_per_patient FROM pts p LEFT JOIN ae ON p.trial_id = ae.trial_id AND p.arm = ae.arm;', ordered: false
    },
    {
      id: 'a04', level: 'Advanced', topic: 'NOT EXISTS',
      title: 'Completers with no side effects',
      task: 'How many enrollments were completed (<code>completed = 1</code>) without a single adverse event? Return one number.',
      what: '<code>NOT EXISTS (SELECT 1 FROM ... WHERE link)</code> is true when the inner query finds no rows. The inner query refers to the outer row: a correlated subquery.',
      think: '"Has no X" questions are anti-joins. NOT EXISTS is the safest way to write them. NOT IN can give wrong results if the list contains a NULL.',
      hints: ['FROM enrollments e WHERE e.completed = 1 AND NOT EXISTS (...)', 'Inner: SELECT 1 FROM adverse_events a WHERE a.enrollment_id = e.enrollment_id'],
      solution: 'SELECT COUNT(*) FROM enrollments e WHERE e.completed = 1 AND NOT EXISTS (SELECT 1 FROM adverse_events a WHERE a.enrollment_id = e.enrollment_id);', ordered: false
    },
    {
      id: 'a05', level: 'Advanced', topic: 'Pivot with MAX(CASE)',
      title: 'ALT change from baseline to week 12',
      task: 'For each enrollment with both a week 0 and a week 12 ALT result, show enrollment_id, baseline ALT, week-12 ALT and the change (week 12 − week 0, 1 decimal). Columns: enrollment_id, alt_w0, alt_w12, change.',
      what: 'Turning rows into columns is a pivot. <code>MAX(CASE WHEN visit_week = 0 THEN value END)</code> picks the week-0 value for each group.',
      think: 'Clinical data is stored "long" (one row per visit). Analysis often needs it "wide" (one row per patient, one column per visit). Filter the test first, pivot, then filter out missing visits.',
      hints: ["WHERE test_name = 'ALT' GROUP BY enrollment_id", 'Wrap in a CTE, then SELECT ... WHERE alt_w12 IS NOT NULL AND alt_w0 IS NOT NULL'],
      solution: "WITH p AS (SELECT enrollment_id, MAX(CASE WHEN visit_week = 0 THEN value END) AS alt_w0, MAX(CASE WHEN visit_week = 12 THEN value END) AS alt_w12 FROM lab_results WHERE test_name = 'ALT' GROUP BY enrollment_id) SELECT enrollment_id, alt_w0, alt_w12, ROUND(alt_w12 - alt_w0, 1) AS change FROM p WHERE alt_w0 IS NOT NULL AND alt_w12 IS NOT NULL;", ordered: false
    },
    {
      id: 'a06', level: 'Advanced', topic: 'ROW_NUMBER',
      title: 'First adverse event for each enrollment',
      task: 'For each enrollment that had any adverse event, show the earliest one: enrollment_id, event_term, onset_date. If two happen on the same day, take the lower ae_id.',
      what: '<code>ROW_NUMBER() OVER (PARTITION BY x ORDER BY y)</code> numbers rows 1, 2, 3… within each group x, in order of y. It does not collapse rows like GROUP BY does.',
      think: '"First/latest/top per group" = ROW_NUMBER in a CTE, then keep rn = 1. A tie-breaker in ORDER BY makes the answer stable.',
      hints: ['ROW_NUMBER() OVER (PARTITION BY enrollment_id ORDER BY onset_date, ae_id) AS rn', 'Put it in a CTE and SELECT ... WHERE rn = 1'],
      solution: 'WITH r AS (SELECT enrollment_id, event_term, onset_date, ROW_NUMBER() OVER (PARTITION BY enrollment_id ORDER BY onset_date, ae_id) AS rn FROM adverse_events) SELECT enrollment_id, event_term, onset_date FROM r WHERE rn = 1;', ordered: false
    },
    {
      id: 'a07', level: 'Advanced', topic: 'RANK',
      title: 'Rank drugs by 2024 revenue',
      task: 'Show drug_name, total 2024 revenue (rounded to 0 decimals) and its rank (1 = highest). Sort by rank. Columns: drug_name, revenue_2024, revenue_rank.',
      what: '<code>RANK() OVER (ORDER BY x DESC)</code> gives positions; ties share a rank and the next rank is skipped (1, 2, 2, 4). <code>DENSE_RANK</code> does not skip (1, 2, 2, 3).',
      think: 'Window functions run after GROUP BY, so you can rank an aggregate directly: RANK() OVER (ORDER BY SUM(revenue) DESC).',
      hints: ["Join sales to drugs, WHERE month LIKE '2024%' (or strftime), GROUP BY drug_name.", 'RANK() OVER (ORDER BY SUM(s.revenue) DESC) AS revenue_rank'],
      solution: "SELECT d.drug_name, ROUND(SUM(s.revenue), 0) AS revenue_2024, RANK() OVER (ORDER BY SUM(s.revenue) DESC) AS revenue_rank FROM sales s JOIN drugs d ON s.drug_id = d.drug_id WHERE s.month BETWEEN '2024-01-01' AND '2024-12-31' GROUP BY d.drug_name ORDER BY revenue_rank;", ordered: true
    },
    {
      id: 'a08', level: 'Advanced', topic: 'Running total',
      title: 'Cumulative Pulmora revenue in India',
      task: 'For Pulmora in the India region, show month, revenue, and the running total of revenue (both rounded to 0 decimals), in month order. Columns: month, revenue, cumulative_revenue.',
      what: '<code>SUM(x) OVER (ORDER BY month)</code> adds up x from the first row to the current row. That is a running total. Add <code>PARTITION BY</code> to restart it per group.',
      think: 'Running totals, moving averages and year-to-date numbers are all "SUM or AVG OVER an ordered window".',
      hints: ["Filter: drug_name = 'Pulmora' AND region = 'India' (join drugs, or find drug_id 6).", 'ROUND(SUM(revenue) OVER (ORDER BY month), 0)'],
      solution: "SELECT s.month, ROUND(s.revenue, 0) AS revenue, ROUND(SUM(s.revenue) OVER (ORDER BY s.month), 0) AS cumulative_revenue FROM sales s JOIN drugs d ON s.drug_id = d.drug_id WHERE d.drug_name = 'Pulmora' AND s.region = 'India' ORDER BY s.month;", ordered: true
    },
    {
      id: 'a09', level: 'Advanced', topic: 'LAG',
      title: 'Month-over-month growth',
      task: 'For Neurolin in Europe, show month, units, previous month\u2019s units, and % change (1 decimal; NULL for the first month), in month order. Columns: month, units, prev_units, pct_change.',
      what: '<code>LAG(x) OVER (ORDER BY month)</code> returns x from the previous row. <code>LEAD</code> looks at the next row.',
      think: 'Any "compared with the previous period" question is LAG. Compute it once in a CTE, then use it in the % formula to keep the query readable.',
      hints: ['CTE: SELECT month, units, LAG(units) OVER (ORDER BY month) AS prev_units FROM ... WHERE ...', 'ROUND(100.0 * (units - prev_units) / prev_units, 1)'],
      solution: "WITH m AS (SELECT s.month, s.units, LAG(s.units) OVER (ORDER BY s.month) AS prev_units FROM sales s JOIN drugs d ON s.drug_id = d.drug_id WHERE d.drug_name = 'Neurolin' AND s.region = 'Europe') SELECT month, units, prev_units, ROUND(100.0 * (units - prev_units) / prev_units, 1) AS pct_change FROM m ORDER BY month;", ordered: true
    },
    {
      id: 'a10', level: 'Advanced', topic: 'Top N per group',
      title: 'Top 2 sites in each trial',
      task: 'For each trial, show the 2 sites with the most enrollments. Break ties by lower site_id. Columns: trial_id, site_name, enrollments. Sort by trial_id, then enrollments descending.',
      what: 'Combine GROUP BY (count per trial and site) with ROW_NUMBER (rank within each trial), then filter rn ≤ 2.',
      think: 'Build it in layers: (1) counts per trial-site, (2) number them within each trial, (3) keep the top 2 and add the site name. Test each layer on its own.',
      hints: ['CTE c: SELECT trial_id, site_id, COUNT(*) AS enrollments FROM enrollments GROUP BY trial_id, site_id', 'CTE r: ROW_NUMBER() OVER (PARTITION BY trial_id ORDER BY enrollments DESC, site_id) AS rn; then join sites and keep rn <= 2'],
      solution: 'WITH c AS (SELECT trial_id, site_id, COUNT(*) AS enrollments FROM enrollments GROUP BY trial_id, site_id), r AS (SELECT c.*, ROW_NUMBER() OVER (PARTITION BY trial_id ORDER BY enrollments DESC, site_id) AS rn FROM c) SELECT r.trial_id, s.site_name, r.enrollments FROM r JOIN sites s ON r.site_id = s.site_id WHERE r.rn <= 2 ORDER BY r.trial_id, r.enrollments DESC, r.site_id;', ordered: true
    },
    {
      id: 'a11', level: 'Advanced', topic: 'Moving average',
      title: '3-month moving average of Cardiovex units',
      task: 'For Cardiovex, total units across all regions per month, and the 3-month moving average (current + 2 previous months, 0 decimals). Columns: month, units, moving_avg_3m. Month order.',
      what: '<code>AVG(x) OVER (ORDER BY month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)</code> averages the current row and the 2 before it. The <code>ROWS BETWEEN</code> part is the window frame.',
      think: 'First aggregate to one row per month (GROUP BY), then apply the window. Window functions can wrap aggregates: AVG(SUM(units)) OVER (...).',
      hints: ["GROUP BY s.month with SUM(s.units), filtering drug_name = 'Cardiovex'.", 'ROUND(AVG(SUM(s.units)) OVER (ORDER BY s.month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 0)'],
      solution: "SELECT s.month, SUM(s.units) AS units, ROUND(AVG(SUM(s.units)) OVER (ORDER BY s.month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 0) AS moving_avg_3m FROM sales s JOIN drugs d ON s.drug_id = d.drug_id WHERE d.drug_name = 'Cardiovex' GROUP BY s.month ORDER BY s.month;", ordered: true
    },
    {
      id: 'a12', level: 'Advanced', topic: 'Putting it together',
      title: 'Safety signal: related severe events by drug',
      task: 'For each drug with trials, compare the Treatment and Placebo arms: % of patients with at least one <b>related</b>, <b>Moderate or Severe</b> adverse event (1 decimal). Columns: drug_name, treatment_pct, placebo_pct. Drugs with no placebo arm show NULL for placebo_pct.',
      what: 'This combines EXISTS-style logic (does the patient have such an event?), conditional aggregation, and joins. Think of it as a mini safety table from a clinical study report.',
      think: 'Make one row per enrollment with a 0/1 flag ("had a related moderate/severe AE"). Then average the flag per drug and arm. Averaging a 0/1 flag gives a proportion, which avoids double-counting patients with many events.',
      hints: ['CTE flags: SELECT e.enrollment_id, e.trial_id, e.arm, CASE WHEN EXISTS (SELECT 1 FROM adverse_events a WHERE a.enrollment_id = e.enrollment_id AND a.related = 1 AND a.severity IN (\'Moderate\',\'Severe\')) THEN 1 ELSE 0 END AS flag FROM enrollments e', "Join trials and drugs; ROUND(100.0 * AVG(CASE WHEN arm = 'Treatment' THEN flag END), 1) — the CASE returns NULL for the other arm, and AVG ignores NULLs."],
      solution: "WITH f AS (SELECT e.trial_id, e.arm, CASE WHEN EXISTS (SELECT 1 FROM adverse_events a WHERE a.enrollment_id = e.enrollment_id AND a.related = 1 AND a.severity IN ('Moderate', 'Severe')) THEN 1 ELSE 0 END AS flag FROM enrollments e) SELECT d.drug_name, ROUND(100.0 * AVG(CASE WHEN f.arm = 'Treatment' THEN f.flag END), 1) AS treatment_pct, ROUND(100.0 * AVG(CASE WHEN f.arm = 'Placebo' THEN f.flag END), 1) AS placebo_pct FROM f JOIN trials t ON f.trial_id = t.trial_id JOIN drugs d ON t.drug_id = d.drug_id GROUP BY d.drug_name;", ordered: false
    }
  ];

  /* Short reference cards for the Learn tab. */
  const REFERENCE = [
    ['Order SQL runs in', 'FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → window functions → ORDER BY → LIMIT. This explains why you cannot use a SELECT alias in WHERE, but you can in ORDER BY.'],
    ['SELECT / FROM', 'Which columns, from which table. SELECT * for all columns.'],
    ['WHERE', "Keep rows where a condition is true. =, <>, <, >, <=, >=, AND, OR, NOT, IN (...), BETWEEN a AND b, LIKE '%text%', IS NULL."],
    ['ORDER BY / LIMIT', 'Sort (ASC default, DESC for highest first) and keep the first n rows.'],
    ['DISTINCT', 'Remove duplicate rows from the result.'],
    ['NULL', 'Missing value. Compare only with IS NULL / IS NOT NULL. Aggregates (except COUNT(*)) skip NULLs. Any arithmetic with NULL gives NULL.'],
    ['COUNT / SUM / AVG / MIN / MAX', 'Aggregate many rows into one value. COUNT(*) counts rows, COUNT(col) counts non-NULL values, COUNT(DISTINCT col) counts unique values.'],
    ['GROUP BY', 'One output row per group. Every selected column must be grouped or aggregated.'],
    ['HAVING', 'Filter groups after aggregation, e.g. HAVING COUNT(*) > 10.'],
    ['INNER JOIN', 'Rows that match in both tables.'],
    ['LEFT JOIN', 'All rows from the left table; unmatched right columns are NULL. Use for "including those with none".'],
    ['CASE WHEN', "If/else inside a query: CASE WHEN x > 0 THEN 'pos' ELSE 'neg' END."],
    ['COALESCE', 'First non-NULL value: COALESCE(col, 0).'],
    ['ROUND / arithmetic', 'ROUND(x, 2). Use 1.0 * or 100.0 * to avoid integer division.'],
    ['strftime (SQLite dates)', "strftime('%Y', d) = year, '%m' = month, '%Y-%m' = year-month. julianday(b) - julianday(a) = days between dates."],
    ['Subquery', 'A query inside another: in WHERE (IN / EXISTS), in FROM (as a table), or as a single value.'],
    ['EXISTS / NOT EXISTS', 'True if the inner query returns any row. Best way to write "has / has no matching rows".'],
    ['CTE (WITH)', 'WITH a AS (...), b AS (...) SELECT ... Names each step so complex queries read top to bottom.'],
    ['ROW_NUMBER / RANK / DENSE_RANK', 'Number rows within a window. ROW_NUMBER is always unique; RANK leaves gaps after ties; DENSE_RANK does not.'],
    ['PARTITION BY', 'Inside OVER(...): restart the window for each group, like GROUP BY but without collapsing rows.'],
    ['LAG / LEAD', 'Value from the previous / next row in the window order. Used for period-over-period changes.'],
    ['SUM / AVG OVER', 'Running totals and moving averages. Add ROWS BETWEEN n PRECEDING AND CURRENT ROW for a moving window.']
  ];

  const api = { QUESTIONS: Q, REFERENCE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.QUESTIONS = Q; root.REFERENCE = REFERENCE; }
})(typeof self !== 'undefined' ? self : this);
