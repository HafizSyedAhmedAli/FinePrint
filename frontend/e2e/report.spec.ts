import { expect, test } from '@playwright/test';

const user = { id: '1', email: 'eren@example.com', role: 'USER' };
const detail = {
  summary: {
    id: '1',
    title: 'Netflix terms',
    sourceType: 'TEXT',
    score: 7,
    classifierVersion: 'keyword-standin-1',
    rulesetVersion: 'rules-1',
    createdAt: '2026-12-18T00:00:00Z',
  },
  findings: [
    {
      category: 'ARBITRATION',
      severity: 'HIGH',
      confidence: 0.6,
      clausePosition: 0,
      evidenceStart: 0,
      evidenceEnd: 20,
      evidenceText: 'Binding arbitration.',
      reasons: ['BINDING_ARBITRATION'],
      safeguards: [],
      countedInScore: true,
    },
  ],
  explanations: [],
};

test('the report page prints, and the checklist follows the language', async ({ page }) => {
  await page.route('**/api/v1/me', (route) => route.fulfill({ json: user }));
  await page.route('**/api/v1/me/analyses/1', (route) => route.fulfill({ json: detail }));

  await page.goto('/library/1/print');
  await expect(page.getByRole('heading', { name: 'Netflix terms' })).toBeVisible();
  await expect(page.getByText(/opt out of arbitration/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Print or save as PDF' })).toBeVisible();

  await page.getByRole('button', { name: 'اردو' }).click();
  await expect(page.getByText('چیک لسٹ')).toBeVisible();

  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('button', { name: 'Print or save as PDF' })).toBeHidden();
});
