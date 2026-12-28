#!/usr/bin/env node
/**
 * Collects the test counts and coverage numbers of both sides into docs/evidence/tests-<date>.md,
 * so the FYDP-I report quotes real figures instead of numbers typed from memory.
 *
 * Step 1, backend (from the backend folder; runs unit and integration tests and the 70% gate):
 *   ./mvnw clean verify          (on Windows PowerShell: .\mvnw.cmd clean verify)
 *
 * Step 2, frontend (from the frontend folder):
 *   bunx vitest run --coverage --coverage.reporter=json-summary --reporter=json --outputFile=coverage/vitest-results.json
 *
 * Step 3, from the repository root:
 *   node scripts/test-report.mjs
 *
 * It only reads files those commands leave behind. A side that has no files is reported as
 * "not measured" instead of being guessed. Needs Node 20 or newer. No packages.
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const OUT = 'docs/evidence';

const pct = (covered, missed) => {
  const total = covered + missed;
  return total === 0 ? 'n/a' : `${((covered / total) * 100).toFixed(1)}%`;
};

/** Adds up the tests of every TEST-*.xml file in a Surefire or Failsafe report folder. */
async function junit(dir) {
  if (!existsSync(dir)) return null;
  const names = (await readdir(dir)).filter((n) => /^TEST-.*\.xml$/.test(n));
  if (names.length === 0) return null;
  const sum = { classes: names.length, tests: 0, failures: 0, errors: 0, skipped: 0 };
  for (const name of names) {
    const head =
      (await readFile(path.join(dir, name), 'utf8')).match(/<testsuite\b[^>]*>/)?.[0] ?? '';
    const read = (attr) => Number(head.match(new RegExp(`\\b${attr}="(\\d+)"`))?.[1] ?? 0);
    sum.tests += read('tests');
    sum.failures += read('failures');
    sum.errors += read('errors');
    sum.skipped += read('skipped');
  }
  return sum;
}

/** JaCoCo's csv, without the *Application classes (the same ones the 70% gate leaves out). */
async function jacoco(file) {
  if (!existsSync(file)) return null;
  const [header, ...rows] = (await readFile(file, 'utf8')).trim().split(/\r?\n/);
  const cols = header.split(',');
  const total = {};
  for (const row of rows) {
    const cells = row.split(',');
    if (cells[cols.indexOf('CLASS')].endsWith('Application')) continue;
    for (const [i, name] of cols.entries()) {
      if (/_(MISSED|COVERED)$/.test(name)) total[name] = (total[name] ?? 0) + Number(cells[i]);
    }
  }
  const ratio = (kind) => pct(total[`${kind}_COVERED`], total[`${kind}_MISSED`]);
  return {
    lines: ratio('LINE'),
    branches: ratio('BRANCH'),
    methods: ratio('METHOD'),
    instructions: ratio('INSTRUCTION'),
    lineCounts: `${total.LINE_COVERED} of ${total.LINE_COVERED + total.LINE_MISSED}`,
  };
}

async function readJson(file) {
  return existsSync(file) ? JSON.parse(await readFile(file, 'utf8')) : null;
}

async function declaredE2e() {
  const dir = 'frontend/e2e';
  if (!existsSync(dir)) return null;
  let count = 0;
  for (const name of (await readdir(dir)).filter((n) => n.endsWith('.spec.ts'))) {
    count += (await readFile(path.join(dir, name), 'utf8')).match(/^test\(/gm)?.length ?? 0;
  }
  return count;
}

const unit = await junit('backend/target/surefire-reports');
const integration = await junit('backend/target/failsafe-reports');
const backendCoverage = await jacoco('backend/target/site/jacoco/jacoco.csv');
const vitest = await readJson('frontend/coverage/vitest-results.json');
const frontendCoverage = (await readJson('frontend/coverage/coverage-summary.json'))?.total;
const e2e = await declaredE2e();

const NOT_MEASURED = '_not measured: run the command in step 1 first_';
const failed = (s) => s.failures + s.errors;
const row = (label, s) =>
  s
    ? `| ${label} | ${s.tests} | ${failed(s)} | ${s.skipped} | ${s.classes} |`
    : `| ${label} | n/a | n/a | n/a | n/a |`;

const lines = [
  '# FinePrint test and coverage figures',
  '',
  `Collected ${new Date().toISOString().replace('T', ' ').slice(0, 16)} UTC by scripts/test-report.mjs`,
  'from the reports of the last test runs.',
  '',
  '## Tests',
  '',
  '| Suite | Tests run | Failed | Skipped | Test classes or files |',
  '| --- | ---: | ---: | ---: | ---: |',
  row('Backend unit tests (Surefire)', unit),
  row('Backend integration tests (Failsafe, real PostgreSQL)', integration),
  vitest
    ? `| Frontend unit and component tests (Vitest) | ${vitest.numTotalTests} | ${vitest.numFailedTests} | ${vitest.numPendingTests ?? 0} | ${vitest.testResults?.length ?? 'n/a'} |`
    : '| Frontend unit and component tests (Vitest) | n/a | n/a | n/a | n/a |',
  `| End-to-end tests (Playwright, declared) | ${e2e ?? 'n/a'} | | | |`,
  '',
  '## Coverage',
  '',
  '| Side | Lines | Branches | Methods or functions | Gate |',
  '| --- | ---: | ---: | ---: | --- |',
  backendCoverage
    ? `| Backend (JaCoCo, ${backendCoverage.lineCounts} lines) | ${backendCoverage.lines} | ${backendCoverage.branches} | ${backendCoverage.methods} | 70% of lines, enforced by mvn verify |`
    : `| Backend (JaCoCo) | n/a | n/a | n/a | 70% of lines, enforced by mvn verify |`,
  frontendCoverage
    ? `| Frontend (Vitest, v8) | ${frontendCoverage.lines.pct}% | ${frontendCoverage.branches.pct}% | ${frontendCoverage.functions.pct}% | 70% of each, enforced by vitest |`
    : `| Frontend (Vitest, v8) | n/a | n/a | n/a | 70% of each, enforced by vitest |`,
  '',
  ...(unit || integration || backendCoverage ? [] : [`Backend: ${NOT_MEASURED}`, '']),
  'Notes: a parameterized test counts once per case in these totals. The end-to-end figure counts the',
  'test() blocks in frontend/e2e; their pass or fail result is shown by the CI run.',
  '',
];

await mkdir(OUT, { recursive: true });
const file = path.join(OUT, `tests-${new Date().toISOString().slice(0, 10)}.md`);
await writeFile(file, lines.join('\n'));
console.log(lines.join('\n'));
console.log(`Saved ${file}`);
