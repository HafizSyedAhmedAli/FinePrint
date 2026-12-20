import { expect, test } from '@playwright/test';

const user = { id: '1', email: 'eren@example.com', role: 'USER' };
const text = 'Your subscription renews automatically every month. '.repeat(3);
const sentence = 'Your subscription renews automatically every month.';

const result = {
  text,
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

test('paste text, see the result, switch to Urdu', async ({ page }) => {
  await page.route('**/api/v1/me', (route) => route.fulfill({ json: user }));
  await page.route('**/api/v1/analyses', (route) => route.fulfill({ json: result }));

  await page.goto('/analyze');
  await page.getByRole('tab', { name: 'Paste Text' }).click();
  await page.getByLabel('Contract text').fill(text);
  await page.getByRole('button', { name: 'Analyze Document' }).click();

  await expect(page.getByRole('meter')).toHaveAttribute('aria-valuenow', '7');
  await expect(page.locator('mark')).toHaveText(sentence);
  await expect(page.getByText('You could keep being charged.')).toBeVisible();

  await page.getByRole('button', { name: 'اردو' }).click();

  await expect(page.getByRole('region', { name: 'Analysis result' })).toHaveAttribute('dir', 'rtl');
  await expect(page.getByText('آپ سے مسلسل رقم لی جا سکتی ہے۔')).toBeVisible();
});
