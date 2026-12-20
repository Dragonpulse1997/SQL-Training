/* Builds a fictional life-sciences database (clinical trials + sales) as SQL text.
   Uses a seeded random generator so every user gets exactly the same data,
   which keeps the practice questions' answers stable. All names are made up. */
(function (root) {
  'use strict';

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const q = v => (v === null || v === undefined) ? 'NULL' : (typeof v === 'number' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'");
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  const addDays = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
  const daysBetween = (a, b) => Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 86400000);

  const SCHEMA = `
CREATE TABLE drugs (
  drug_id INTEGER PRIMARY KEY,
  drug_name TEXT NOT NULL,
  therapeutic_area TEXT NOT NULL,
  manufacturer TEXT NOT NULL,
  approval_year INTEGER          -- NULL = not yet approved
);
CREATE TABLE trials (
  trial_id TEXT PRIMARY KEY,
  drug_id INTEGER NOT NULL REFERENCES drugs(drug_id),
  phase TEXT NOT NULL,           -- 'Phase 1', 'Phase 2', 'Phase 3'
  indication TEXT NOT NULL,
  status TEXT NOT NULL,          -- 'Recruiting', 'Completed', 'Terminated'
  start_date TEXT NOT NULL,      -- 'YYYY-MM-DD'
  end_date TEXT,                 -- NULL while recruiting
  target_enrollment INTEGER NOT NULL
);
CREATE TABLE sites (
  site_id INTEGER PRIMARY KEY,
  site_name TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL
);
CREATE TABLE patients (
  patient_id INTEGER PRIMARY KEY,
  sex TEXT NOT NULL,             -- 'F' or 'M'
  birth_year INTEGER NOT NULL,
  country TEXT NOT NULL,
  bmi REAL                       -- NULL = not recorded
);
CREATE TABLE enrollments (
  enrollment_id INTEGER PRIMARY KEY,
  trial_id TEXT NOT NULL REFERENCES trials(trial_id),
  patient_id INTEGER NOT NULL REFERENCES patients(patient_id),
  site_id INTEGER NOT NULL REFERENCES sites(site_id),
  arm TEXT NOT NULL,             -- 'Treatment' or 'Placebo'
  enroll_date TEXT NOT NULL,
  completed INTEGER NOT NULL,    -- 1 = finished the study, 0 = not (dropped out or still ongoing)
  dropout_reason TEXT            -- NULL unless the patient dropped out
);
CREATE TABLE adverse_events (
  ae_id INTEGER PRIMARY KEY,
  enrollment_id INTEGER NOT NULL REFERENCES enrollments(enrollment_id),
  event_term TEXT NOT NULL,
  severity TEXT NOT NULL,        -- 'Mild', 'Moderate', 'Severe'
  serious INTEGER NOT NULL,      -- 1 = serious adverse event (SAE)
  related INTEGER NOT NULL,      -- 1 = investigator thinks it is related to the drug
  onset_date TEXT NOT NULL
);
CREATE TABLE lab_results (
  lab_id INTEGER PRIMARY KEY,
  enrollment_id INTEGER NOT NULL REFERENCES enrollments(enrollment_id),
  test_name TEXT NOT NULL,       -- 'ALT', 'Creatinine', 'Hemoglobin'
  visit_week INTEGER NOT NULL,   -- 0 (baseline), 4, 8, 12
  value REAL NOT NULL,
  unit TEXT NOT NULL
);
CREATE TABLE sales (
  sale_id INTEGER PRIMARY KEY,
  drug_id INTEGER NOT NULL REFERENCES drugs(drug_id),
  region TEXT NOT NULL,
  month TEXT NOT NULL,           -- first day of month, 'YYYY-MM-01'
  units INTEGER NOT NULL,
  revenue REAL NOT NULL          -- USD
);`;

  const DRUGS = [
    [1, 'Cardiovex', 'Cardiology', 'Helix Pharma', 2014],
    [2, 'Glucoral', 'Endocrinology', 'Novagen Bio', 2016],
    [3, 'Oncatrin', 'Oncology', 'Arcadia Therapeutics', 2019],
    [4, 'Neurolin', 'Neurology', 'Helix Pharma', 2021],
    [5, 'Immunexa', 'Immunology', 'Novagen Bio', 2018],
    [6, 'Pulmora', 'Respiratory', 'Arcadia Therapeutics', 2022],
    [7, 'Oncavir', 'Oncology', 'Helix Pharma', null],
    [8, 'Dermasil', 'Dermatology', 'Novagen Bio', null]     // no trials: useful for LEFT JOIN
  ];

  // trial_id, drug_id, phase, indication, status, start, end, target
  const TRIALS = [
    ['LS-101', 1, 'Phase 3', 'Hypertension', 'Completed', '2021-02-01', '2023-03-31', 60],
    ['LS-102', 2, 'Phase 3', 'Type 2 Diabetes', 'Completed', '2021-06-01', '2023-08-31', 70],
    ['LS-103', 2, 'Phase 2', 'Type 1 Diabetes', 'Terminated', '2022-01-10', '2023-02-28', 40],
    ['LS-104', 3, 'Phase 3', 'Non-small Cell Lung Cancer', 'Completed', '2021-09-01', '2024-01-31', 55],
    ['LS-105', 3, 'Phase 2', 'Breast Cancer', 'Recruiting', '2023-05-01', null, 50],
    ['LS-106', 4, 'Phase 2', 'Migraine', 'Completed', '2022-03-01', '2023-12-31', 45],
    ['LS-107', 5, 'Phase 3', 'Rheumatoid Arthritis', 'Completed', '2021-11-01', '2024-02-29', 60],
    ['LS-108', 5, 'Phase 2', 'Psoriasis', 'Recruiting', '2024-01-15', null, 40],
    ['LS-109', 6, 'Phase 3', 'Asthma', 'Completed', '2022-02-01', '2024-04-30', 55],
    ['LS-110', 7, 'Phase 1', 'Solid Tumours', 'Completed', '2023-01-09', '2023-12-15', 24],
    ['LS-111', 7, 'Phase 2', 'Colorectal Cancer', 'Recruiting', '2024-03-01', null, 45],
    ['LS-112', 4, 'Phase 3', 'Epilepsy', 'Terminated', '2022-09-01', '2024-03-31', 50]
  ];

  const SITES = [
    [1, 'Apollo Research Centre', 'Chennai', 'India'],
    [2, 'Lakeside Clinical Unit', 'Mumbai', 'India'],
    [3, 'St. Anne Hospital', 'Boston', 'USA'],
    [4, 'Riverside Medical Center', 'Houston', 'USA'],
    [5, 'Thames Trials Unit', 'London', 'UK'],
    [6, 'Charité Studienzentrum', 'Berlin', 'Germany'],
    [7, 'São Lucas Research', 'São Paulo', 'Brazil'],
    [8, 'Sakura Clinical Institute', 'Osaka', 'Japan'],
    [9, 'Northgate Hospital', 'Manchester', 'UK'],
    [10, 'Delhi Health Sciences', 'New Delhi', 'India']
  ];

  const COUNTRIES = ['India', 'India', 'India', 'USA', 'USA', 'UK', 'Germany', 'Brazil', 'Japan'];
  const AE_TERMS = ['Headache', 'Nausea', 'Fatigue', 'Dizziness', 'Rash', 'Elevated ALT', 'Insomnia', 'Diarrhoea', 'Injection site reaction', 'Cough'];
  const DROP = ['Adverse event', 'Withdrew consent', 'Lost to follow-up', 'Protocol violation'];
  const LABS = [['ALT', 'U/L', 25, 8], ['Creatinine', 'mg/dL', 0.9, 0.15], ['Hemoglobin', 'g/dL', 13.5, 1.2]];
  const REGIONS = ['India', 'North America', 'Europe', 'Latin America'];

  function buildSQL() {
    const rnd = mulberry32(20261220);
    const pick = a => a[Math.floor(rnd() * a.length)];
    const between = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    const normal = () => { let s = 0; for (let i = 0; i < 6; i++) s += rnd(); return s - 3; };
    const round = (x, d) => Number(x.toFixed(d));
    const out = [SCHEMA];
    const ins = (table, rows) => rows.forEach(r => out.push('INSERT INTO ' + table + ' VALUES (' + r.map(q).join(', ') + ');'));

    ins('drugs', DRUGS);
    ins('trials', TRIALS);
    ins('sites', SITES);

    // patients
    const patients = [];
    for (let id = 1; id <= 420; id++) {
      const bmi = rnd() < 0.06 ? null : round(Math.min(45, Math.max(16, 26 + normal() * 3.5)), 1);
      patients.push([id, rnd() < 0.52 ? 'F' : 'M', between(1945, 2003), pick(COUNTRIES), bmi]);
    }
    ins('patients', patients);

    // enrollments: fill each trial, sites in the patient's country where possible
    const enrollments = [], aes = [], labs = [];
    let eid = 1, aeid = 1, labid = 1;
    const used = new Map();
    TRIALS.forEach(t => {
      const [trialId, , phase, , status, start, end] = t;
      const target = t[7];
      const n = status === 'Recruiting' ? Math.round(target * (0.45 + rnd() * 0.3)) : status === 'Terminated' ? Math.round(target * (0.5 + rnd() * 0.3)) : between(target - 4, target + 3);
      const windowEnd = end || '2024-11-30';
      const span = Math.max(30, daysBetween(start, windowEnd) - 120);
      for (let k = 0; k < n; k++) {
        let p;
        do { p = patients[Math.floor(rnd() * patients.length)]; } while ((used.get(p[0]) || []).includes(trialId) || ((used.get(p[0]) || []).length >= 2));
        used.set(p[0], (used.get(p[0]) || []).concat(trialId));
        const local = SITES.filter(s => s[3] === p[3]);
        const site = local.length && rnd() < 0.85 ? pick(local) : pick(SITES);
        const arm = phase === 'Phase 1' ? 'Treatment' : (rnd() < 0.5 ? 'Treatment' : 'Placebo');
        const enrollDate = addDays(start, Math.floor(rnd() * span));
        let completed = 0, reason = null, lastWeek = 12;
        if (status === 'Recruiting') {
          const ongoing = daysBetween(enrollDate, '2024-12-01') < 90;
          if (!ongoing && rnd() < 0.85) completed = 1;
          else if (!ongoing) { reason = pick(DROP); lastWeek = pick([0, 4, 8]); }
          else lastWeek = pick([0, 4]);
        } else {
          const dropP = status === 'Terminated' ? 0.35 : (arm === 'Treatment' ? 0.16 : 0.11);
          if (rnd() < dropP) { reason = rnd() < (arm === 'Treatment' ? 0.4 : 0.2) ? 'Adverse event' : pick(DROP.slice(1)); lastWeek = pick([0, 4, 8]); }
          else completed = 1;
        }
        enrollments.push([eid, trialId, p[0], site[0], arm, enrollDate, completed, reason]);

        // adverse events: more on treatment, oncology more severe
        const onc = /Cancer|Tumour/.test(t[3]);
        const lambda = (arm === 'Treatment' ? 1.1 : 0.6) * (onc ? 1.6 : 1);
        let count = 0; { let L = Math.exp(-lambda), pr = 1; do { count++; pr *= rnd(); } while (pr > L); count--; }
        if (reason === 'Adverse event') count = Math.max(1, count);
        for (let a = 0; a < count; a++) {
          const sevR = rnd() + (onc ? 0.15 : 0);
          const severity = sevR > 0.93 ? 'Severe' : sevR > 0.65 ? 'Moderate' : 'Mild';
          const serious = severity === 'Severe' && rnd() < 0.6 ? 1 : (severity === 'Moderate' && rnd() < 0.05 ? 1 : 0);
          const related = arm === 'Treatment' ? (rnd() < 0.55 ? 1 : 0) : (rnd() < 0.2 ? 1 : 0);
          aes.push([aeid++, eid, pick(AE_TERMS), severity, serious, related, addDays(enrollDate, between(2, lastWeek * 7 + 6))]);
        }

        // labs at weeks 0..lastWeek; treatment arm drifts ALT up a little
        const base = LABS.map(([, , m, sd]) => m + normal() * sd);
        [0, 4, 8, 12].filter(w => w <= lastWeek).forEach(w => {
          LABS.forEach(([name, unit, , sd], i) => {
            let v = base[i] + normal() * sd * 0.3;
            if (name === 'ALT' && arm === 'Treatment') v += w * 0.45;
            if (name === 'Hemoglobin' && onc && arm === 'Treatment') v -= w * 0.06;
            labs.push([labid++, eid, name, w, round(Math.max(0.1, v), name === 'Creatinine' ? 2 : 1), unit]);
          });
        });
        eid++;
      }
    });
    ins('enrollments', enrollments);
    ins('adverse_events', aes);
    ins('lab_results', labs);

    // sales for approved drugs, Jan 2023 - Dec 2024
    const sales = [];
    let sid = 1;
    const price = { 1: 42, 2: 55, 3: 1850, 4: 310, 5: 940, 6: 120 };
    const base = { 1: 9000, 2: 12000, 3: 160, 4: 900, 5: 420, 6: 2600 };
    const regionMult = { India: 1.4, 'North America': 1, Europe: 0.9, 'Latin America': 0.5 };
    const priceMult = { India: 0.35, 'North America': 1, Europe: 0.75, 'Latin America': 0.55 };
    DRUGS.filter(d => d[4] !== null).forEach(d => {
      const growth = d[0] === 6 ? 0.045 : d[0] === 4 ? 0.03 : d[0] === 1 ? -0.004 : 0.012;
      REGIONS.forEach(r => {
        for (let m = 0; m < 24; m++) {
          const month = (2023 + Math.floor(m / 12)) + '-' + pad(m % 12 + 1) + '-01';
          const season = d[0] === 6 ? 1 + 0.15 * Math.cos((m % 12) / 12 * 2 * Math.PI) : 1;
          const units = Math.max(1, Math.round(base[d[0]] * regionMult[r] * Math.pow(1 + growth, m) * season * (1 + normal() * 0.05)));
          sales.push([sid++, d[0], r, month, units, round(units * price[d[0]] * priceMult[r], 2)]);
        }
      });
    });
    ins('sales', sales);
    return out.join('\n');
  }

  const TABLE_NOTES = {
    drugs: 'One row per drug. approval_year is NULL for drugs still in development.',
    trials: 'One row per clinical trial. end_date is NULL while a trial is still recruiting.',
    sites: 'Hospitals and clinics that run the trials.',
    patients: 'Trial participants. bmi is NULL when not recorded. A patient can be in up to 2 trials.',
    enrollments: 'Links a patient to a trial at a site. The central table that most joins go through.',
    adverse_events: 'Side effects reported during a trial. One enrollment can have many events.',
    lab_results: 'Blood test results at weeks 0, 4, 8 and 12. Week 0 is the baseline.',
    sales: 'Monthly units and revenue (USD) for approved drugs, Jan 2023 to Dec 2024.'
  };

  const api = { buildSQL, TABLE_NOTES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LSData = api;
})(typeof self !== 'undefined' ? self : this);
