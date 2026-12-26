import { expect, test } from '@playwright/test';

const user = { id: '1', email: 'eren@example.com', role: 'USER' };
const sentence = 'Your subscription renews automatically every month.';

const result = {
  text: sentence,
  classifier: { name: 'keyword-standin', version: '1', trainedModel: false },
  rulesetVersion: 'rules-1',
  score: 7,
  scoreScale: '1 = lowest risk, 10 = highest risk',
  disclaimer: 'Not legal advice.',
  findings: [
    {
      category: 'AUTO_RENEWAL',
      severity: 'HIGH',
      confidence: 0.6,
      clausePosition: 0,
      evidenceStart: 0,
      evidenceEnd: sentence.length,
      evidenceText: sentence,
      reasons: ['AUTO_RENEWS', 'NO_CANCELLATION_TERMS'],
      safeguards: [],
      countedInScore: true,
    },
  ],
  explanations: [
    {
      category: 'AUTO_RENEWAL',
      severity: 'HIGH',
      textEn: 'You could keep being charged.',
      textUr: 'آپ سے مسلسل رقم لی جا سکتی ہے۔',
      reviewed: false,
    },
  ],
};

/** A tiny but valid one-page PDF, built in memory so no fixture file is needed. */
function tinyPdf(line: string): Buffer {
  const stream = `BT /F1 12 Tf 72 720 Td (${line}) Tj ET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [];
  objects.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}

test('upload a PDF, see the result, switch to Urdu', async ({ page }) => {
  let upload: { contentType: string; body: string } | null = null;

  await page.route('**/api/v1/me', (route) => route.fulfill({ json: user }));
  await page.route('**/api/v1/analyses', (route) => {
    const request = route.request();
    upload = {
      contentType: request.headers()['content-type'] ?? '',
      body: request.postDataBuffer()?.toString('latin1') ?? '',
    };
    return route.fulfill({ json: result });
  });

  await page.goto('/analyze');
  await page.getByLabel('Upload a PDF').setInputFiles({
    name: 'subscription-terms.pdf',
    mimeType: 'application/pdf',
    buffer: tinyPdf(sentence),
  });

  await expect(page.getByRole('region', { name: 'Chosen document' })).toContainText(
    'subscription-terms.pdf',
  );
  await page.getByRole('button', { name: 'Analyze Document' }).click();

  await expect(page.getByRole('meter')).toHaveAttribute('aria-valuenow', '7');
  await expect(page.locator('mark')).toHaveText(sentence);

  // The browser must have sent the real file as multipart form data.
  expect(upload).not.toBeNull();
  const sent = upload as unknown as { contentType: string; body: string };
  expect(sent.contentType).toContain('multipart/form-data');
  expect(sent.body).toContain('name="file"');
  expect(sent.body).toContain('filename="subscription-terms.pdf"');
  expect(sent.body).toContain('%PDF-1.4');

  await page.getByRole('button', { name: 'اردو' }).click();
  await expect(page.getByRole('region', { name: 'Analysis result' })).toHaveAttribute('dir', 'rtl');
  await expect(page.getByText('آپ سے مسلسل رقم لی جا سکتی ہے۔')).toBeVisible();
});

test('a file over 10 MB is refused in the browser and never sent', async ({ page }) => {
  let requests = 0;
  await page.route('**/api/v1/me', (route) => route.fulfill({ json: user }));
  await page.route('**/api/v1/analyses', (route) => {
    requests += 1;
    return route.fulfill({ json: result });
  });

  await page.goto('/analyze');
  await page.getByLabel('Upload a PDF').setInputFiles({
    name: 'huge.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.alloc(10 * 1024 * 1024 + 1, 1),
  });

  await expect(
    page.getByRole('alert').filter({ hasText: 'That file is too large. The limit is 10 MB.' }),
  ).toBeVisible();
  await expect(page.getByRole('region', { name: 'Chosen document' })).toHaveCount(0);
  expect(requests).toBe(0);
});

test('a file that is not a PDF is refused with a hint to paste instead', async ({ page }) => {
  await page.route('**/api/v1/me', (route) => route.fulfill({ json: user }));

  await page.goto('/analyze');
  await page.getByLabel('Upload a PDF').setInputFiles({
    name: 'terms.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    buffer: Buffer.from('not a pdf'),
  });

  await expect(
    page.getByRole('alert').filter({ hasText: 'Only PDF files are supported' }),
  ).toBeVisible();
});
