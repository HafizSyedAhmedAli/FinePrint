import { expect, test } from '@playwright/test';

test('home page shows the headline and the legal disclaimer', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { level: 1, name: /know what.s hidden in the fine print/i }),
  ).toBeVisible();
  await expect(page.getByText(/does not give legal advice/i)).toBeVisible();
});

test('the hero call to action opens the analyze page', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('link', { name: /analyze a contract/i })
    .first()
    .click();
  await expect(page).toHaveURL(/\/analyze$/);
});
