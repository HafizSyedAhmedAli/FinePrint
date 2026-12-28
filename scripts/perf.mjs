#!/usr/bin/env node
/**
 * Measures how long FinePrint takes to analyze documents, and writes the numbers to
 * docs/perf/perf-<date>.md so they can go straight into the FYDP-I report.
 *
 * Run the stack first (docker compose up --build), then:
 *
 *   node scripts/perf.mjs
 *   node scripts/perf.mjs --runs 50 --pdf path/to/a/real/contract.pdf
 *
 * Options
 *   --base <url>   Backend address. Default http://localhost:8080 (straight to Spring Boot).
 *   --runs <n>     Timed requests per case. Default 30.
 *   --pdf <file>   Also time this real PDF (cold = first upload, repeat = same file again).
 *   --out <dir>    Where the report goes. Default docs/perf.
 *
 * How the cases work
 *   cold    Every request has text the server has never seen (a unique reference line is added),
 *           so the analysis cache cannot answer it.
 *   warm    The same text again. The first send is not timed; the timed ones can be answered
 *           from the cache.
 *
 * Why talk to the backend directly: the limiter allows 20 analyses per minute per address. The
 * backend trusts the last X-Forwarded-For entry in the compose setup, so each request here
 * claims its own address. The limiter still runs on every request; it just never has to refuse.
 * Going through the frontend proxy (port 3000) overwrites that header, so the limiter would
 * refuse after 20 requests and this script stops with an explanation.
 *
 * Needs Node 20 or newer. No packages.
 */
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { parseArgs } from 'node:util';

const { values: opts } = parseArgs({
  options: {
    base: { type: 'string', default: 'http://localhost:8080' },
    runs: { type: 'string', default: '30' },
    pdf: { type: 'string' },
    out: { type: 'string', default: 'docs/perf' },
  },
});

const BASE = opts.base.replace(/\/$/, '');
const RUNS = Number.parseInt(opts.runs, 10);
if (!Number.isInteger(RUNS) || RUNS < 5) fail('--runs must be a whole number of at least 5.');

// ---------------------------------------------------------------- test documents

/** Small deterministic random numbers, so every run uses the same documents. */
function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RISKY = [
  'Your subscription renews automatically every month unless you cancel before the renewal date.',
  'You may cancel at any time, but no refund is given for the unused part of a billing period.',
  'We may change the price of the service at any time and will tell you by email.',
  'We may share your personal data with our partners and affiliates for marketing purposes.',
  'Any dispute will be settled by binding arbitration, and you waive your right to a class action.',
  'To the fullest extent permitted by law, our liability is limited to the fees you paid in the last month.',
];

const NEUTRAL = [
  'These terms describe how you may use the service and what you can expect from us.',
  'The service is provided by the company named at the top of this document.',
  'Words in capital letters have the meanings given in the definitions section.',
  'We may update the design and features of the service from time to time.',
  'You are responsible for keeping your password secret and your details correct.',
  'Notices will be sent to the email address on your account.',
  'If part of these terms cannot be enforced, the rest still applies.',
  'You must be at least eighteen years old to create an account.',
];

/** Builds a contract-like text of about `chars` characters, one risky clause in four. */
function makeDocument(chars, seed) {
  const random = seeded(seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const sections = [];
  let length = 0;
  let n = 1;
  while (length < chars) {
    const sentences = [];
    const count = 3 + Math.floor(random() * 3);
    for (let i = 0; i < count; i += 1) sentences.push(pick(random() < 0.25 ? RISKY : NEUTRAL));
    const section = `${n}. Section ${n}\n${sentences.join(' ')}`;
    sections.push(section);
    length += section.length + 2;
    n += 1;
  }
  return sections.join('\n\n').slice(0, chars);
}

/** A reference line makes the text unique, so the cache has never seen it. */
const unique = (text) => `${text}\n\nReference ${randomUUID()}.`;

// ---------------------------------------------------------------- PDF building (no packages)

function wrap(text, width) {
  const lines = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      if (line && line.length + word.length + 1 > width) {
        lines.push(line);
        line = word;
      } else {
        line = line ? `${line} ${word}` : word;
      }
    }
    lines.push(line);
  }
  return lines;
}

/** Text that fills exactly `pages` pages (20 lines each), leaving one line for a reference. */
function pdfBody(pages, seed) {
  const lines = wrap(makeDocument(pages * 20 * 90, seed), 85);
  return lines.slice(0, pages * 20 - 1).join('\n');
}

const escapePdf = (s) => s.replace(/[\\()]/g, '\\$&');

/** A plain text PDF, 20 lines a page. Returns the bytes and the number of pages. */
function makePdf(text) {
  const lines = wrap(text, 85);
  const pages = [];
  for (let i = 0; i < lines.length; i += 20) pages.push(lines.slice(i, i + 20));

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    null,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  const kids = [];
  for (const pageLines of pages) {
    const pageId = objects.length + 1;
    kids.push(`${pageId} 0 R`);
    const stream = `BT /F1 10 Tf 14 TL 50 740 Td ${pageLines.map((l) => `(${escapePdf(l)}) Tj T*`).join(' ')} ET`;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${pageId + 1} 0 R /Resources << /Font << /F1 3 0 R >> >> >>`,
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    );
  }
  objects[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pages.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets = [];
  objects.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return { bytes: Buffer.from(pdf, 'latin1'), pages: pages.length };
}

// ---------------------------------------------------------------- requests

let addressCounter = 0;
/** A different client address for every request, so the rate limiter never refuses. */
function nextAddress() {
  addressCounter += 1;
  return `10.${(addressCounter >> 16) & 255}.${(addressCounter >> 8) & 255}.${addressCounter & 255}`;
}

async function send(init) {
  const started = performance.now();
  const response = await fetch(`${BASE}/api/v1/analyses`, {
    method: 'POST',
    ...init,
    headers: { 'X-Forwarded-For': nextAddress(), ...init.headers },
  });
  if (response.status === 429) {
    fail(
      'The server refused with 429 (too many requests).\n' +
        'Point --base at the backend (http://localhost:8080), not at the frontend proxy, and make sure\n' +
        'RATE_LIMIT_TRUST_FORWARDED_FOR is true (it is in compose.yaml).',
    );
  }
  const body = await response.json().catch(() => null);
  const elapsed = performance.now() - started;
  if (!response.ok) {
    fail(`The server answered ${response.status}: ${JSON.stringify(body)?.slice(0, 300)}`);
  }
  return {
    ms: elapsed,
    score: body.score,
    findings: body.findings?.length ?? 0,
    pages: body.pageCount ?? null,
  };
}

const sendText = (text) =>
  send({ headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });

function sendPdf(bytes, name) {
  const form = new FormData();
  form.append('file', new Blob([bytes], { type: 'application/pdf' }), name);
  return send({ body: form });
}

// ---------------------------------------------------------------- statistics

function stats(samples) {
  const sorted = [...samples].sort((a, b) => a - b);
  const nearest = (p) => sorted[Math.max(0, Math.ceil(p * sorted.length) - 1)];
  return {
    n: sorted.length,
    min: sorted[0],
    p50: nearest(0.5),
    p95: nearest(0.95),
    max: sorted[sorted.length - 1],
    mean: sorted.reduce((a, b) => a + b, 0) / sorted.length,
  };
}

const ms = (value) => (value >= 100 ? value.toFixed(0) : value.toFixed(1));

async function timed(count, makeRequest) {
  const samples = [];
  let last = null;
  for (let i = 0; i < count; i += 1) {
    last = await makeRequest();
    samples.push(last.ms);
  }
  return { ...stats(samples), last };
}

// ---------------------------------------------------------------- the run

function fail(message) {
  console.error(`\n${message}\n`);
  process.exit(1);
}

async function checkServer() {
  try {
    const response = await fetch(`${BASE}/actuator/health/readiness`);
    if (!response.ok) throw new Error(`status ${response.status}`);
  } catch (error) {
    fail(
      `Cannot reach the backend at ${BASE} (${error.message}).\n` +
        'Start it with: docker compose up --build   (wait until the backend is healthy)',
    );
  }
}

function kb(chars) {
  return chars >= 1024 ? `${(chars / 1024).toFixed(0)} KB` : `${chars} B`;
}

async function main() {
  await checkServer();
  console.log(`Measuring ${BASE} with ${RUNS} timed requests per case...\n`);

  const textCases = [
    { name: 'Small contract', chars: 2_000, seed: 1 },
    { name: 'Medium contract', chars: 30_000, seed: 2 },
    { name: 'Large contract', chars: 190_000, seed: 3 },
  ];
  const textRows = [];
  for (const { name, chars, seed } of textCases) {
    const base = makeDocument(chars, seed);
    for (let i = 0; i < 3; i += 1) await sendText(unique(base)); // warm-up, not counted
    const cold = await timed(RUNS, () => sendText(unique(base)));
    await sendText(base); // first sight of this exact text, not counted
    const warm = await timed(RUNS, () => sendText(base));
    textRows.push({ name, chars, cold, warm });
    console.log(
      `${name.padEnd(16)} cold p50 ${ms(cold.p50)} ms, p95 ${ms(cold.p95)} ms | warm p50 ${ms(warm.p50)} ms, p95 ${ms(warm.p95)} ms`,
    );
  }

  const pdfRuns = Math.max(5, Math.floor(RUNS / 3));
  const pdfCases = [
    { name: 'Generated PDF, 10 pages', body: pdfBody(10, 4), runs: RUNS },
    { name: 'Generated PDF, 100 pages', body: pdfBody(100, 5), runs: pdfRuns },
  ];
  const pdfRows = [];
  const marked = (body) => makePdf(`Reference ${randomUUID()}.\n${body}`);
  for (const { name, body, runs } of pdfCases) {
    const fixed = makePdf(`Reference fixed.\n${body}`);
    await sendPdf(marked(body).bytes, 'warmup.pdf');
    const cold = await timed(runs, () => sendPdf(marked(body).bytes, 'cold.pdf'));
    await sendPdf(fixed.bytes, 'repeat.pdf');
    const repeat = await timed(runs, () => sendPdf(fixed.bytes, 'repeat.pdf'));
    pdfRows.push({ name, pages: fixed.pages, size: fixed.bytes.length, cold, repeat });
    console.log(
      `${name.padEnd(26)} cold p50 ${ms(cold.p50)} ms, p95 ${ms(cold.p95)} ms | repeat p50 ${ms(repeat.p50)} ms`,
    );
  }

  if (opts.pdf) {
    const bytes = await readFile(opts.pdf);
    await sendPdf(bytes, path.basename(opts.pdf));
    const again = await timed(Math.max(5, Math.floor(RUNS / 3)), () =>
      sendPdf(bytes, path.basename(opts.pdf)),
    );
    const first = await sendPdf(bytes, path.basename(opts.pdf));
    pdfRows.push({
      name: `Your PDF: ${path.basename(opts.pdf)}`,
      pages: first.pages ?? '?',
      size: bytes.length,
      cold: null,
      repeat: again,
    });
    console.log(`${path.basename(opts.pdf)} repeat p50 ${ms(again.p50)} ms`);
  }

  const report = buildReport(textRows, pdfRows);
  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
  await mkdir(opts.out, { recursive: true });
  const file = path.join(opts.out, `perf-${stamp}.md`);
  await writeFile(file, report);
  console.log(`\nSaved ${file}`);
}

function buildReport(textRows, pdfRows) {
  const cpu = os.cpus();
  const when = new Date().toISOString().replace('T', ' ').slice(0, 16);
  const lines = [
    '# FinePrint performance measurements',
    '',
    `Measured ${when} UTC against ${BASE}. All times are in milliseconds, measured by the client`,
    'from sending the request to reading the full JSON answer (so they include the network on this machine,',
    'the analysis, the explanations and the response). p50 is the median; p95 is the value 95% of requests beat.',
    `${RUNS} timed requests per text case, ${Math.max(5, Math.floor(RUNS / 3))} per large PDF case.`,
    '',
    '## Text analysis',
    '',
    '| Document | Size | Cold p50 | Cold p95 | Warm p50 | Warm p95 | Cache speed-up (p50) |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...textRows.map(
      ({ name, chars, cold, warm }) =>
        `| ${name} | ${kb(chars)} | ${ms(cold.p50)} | ${ms(cold.p95)} | ${ms(warm.p50)} | ${ms(warm.p95)} | ${(cold.p50 / warm.p50).toFixed(1)}x |`,
    ),
    '',
    'Cold means the text had never been seen, so the full analysis ran. Warm means the identical text again,',
    'which the cache can answer. The explanations are looked up on every request, cached or not.',
    '',
    '## PDF upload',
    '',
    '| File | Pages | File size | Cold p50 | Cold p95 | Repeat p50 | Repeat p95 |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...pdfRows.map(
      ({ name, pages, size, cold, repeat }) =>
        `| ${name} | ${pages} | ${kb(size)} | ${cold ? ms(cold.p50) : 'n/a'} | ${cold ? ms(cold.p95) : 'n/a'} | ${ms(repeat.p50)} | ${ms(repeat.p95)} |`,
    ),
    '',
    'Cold: a PDF whose text is new, so the text is extracted and analyzed. Repeat: the same file again;',
    'the text is extracted again (the cache sits after extraction) but the analysis comes from the cache.',
    '',
    '## What was analyzed',
    '',
    ...textRows.map(
      ({ name, cold }) =>
        `- ${name}: ${cold.last.findings} findings, score ${cold.last.score} out of 10.`,
    ),
    '',
    '## Machine',
    '',
    `- CPU: ${cpu[0]?.model.trim()} (${cpu.length} logical cores)`,
    `- Memory: ${(os.totalmem() / 1024 ** 3).toFixed(1)} GB`,
    `- OS: ${os.type()} ${os.release()} (${os.arch()})`,
    `- Node.js: ${process.version}`,
    '- The backend ran in Docker (see compose.yaml: Spring Boot, PostgreSQL 17, Redis). On Windows or macOS',
    '  Docker runs inside a virtual machine, which adds some overhead.',
    '',
    '## How to repeat this',
    '',
    '```',
    'docker compose up --build',
    'node scripts/perf.mjs',
    '```',
    '',
  ];
  return lines.join('\n');
}

main().catch((error) => fail(`The run failed: ${error.stack ?? error}`));
