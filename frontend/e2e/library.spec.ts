import { expect, test } from '@playwright/test';

const user = { id: '1', email: 'eren@example.com', role: 'USER' };
const item = {
  id: '1',
  title: 'Netflix terms',
  sourceType: 'TEXT',
  score: 7,
  createdAt: '2026-12-18T00:00:00Z',
};

test('delete my data empties the library', async ({ page }) => {
  let items = [item];
  await page.route('**/api/v1/me', (route) => route.fulfill({ json: user }));
  await page.route('**/api/v1/me/analyses?*', (route) =>
    route.fulfill({ json: { items, page: 0, size: 10, total: items.length } }),
  );
  await page.route('**/api/v1/me/data', (route) => {
    items = [];
    return route.fulfill({ status: 204 });
  });
  page.on('dialog', (dialog) => dialog.accept());

  await page.goto('/library');
  await expect(page.getByText('Netflix terms')).toBeVisible();
  await page.getByRole('button', { name: 'Delete all my data' }).click();
  await expect(page.getByText('You have not saved anything yet.')).toBeVisible();
});
