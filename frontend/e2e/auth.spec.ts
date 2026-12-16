import { expect, test, type Page } from '@playwright/test';

// The backend is mocked here so this test checks the browser flow on its own. Full-stack tests
// against the real API run in Phase F.
const user = {
  id: '11111111-1111-1111-1111-111111111111',
  email: 'eren@example.com',
  role: 'USER',
};

async function mockSignedOut(page: Page) {
  await page.route('**/api/v1/me', (route) => route.fulfill({ status: 401, json: {} }));
  await page.route('**/api/v1/auth/refresh', (route) => route.fulfill({ status: 401, json: {} }));
}

test('a signed-out visitor is sent to login and returns to the page after signing in', async ({
  page,
}) => {
  await mockSignedOut(page);
  await page.goto('/analyze');
  await expect(page).toHaveURL(/\/login\?next=%2Fanalyze/);

  // The login succeeds, and from then on /me works.
  await page.route('**/api/v1/auth/login', async (route) => {
    await page.unroute('**/api/v1/me');
    await page.route('**/api/v1/me', (r) => r.fulfill({ json: user }));
    await route.fulfill({ json: user });
  });

  await page.getByLabel('Email').fill('eren@example.com');
  await page.getByLabel('Password').fill('correct-horse-battery');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(/\/analyze$/);
  await expect(page.getByText('eren@example.com')).toBeVisible();
});

test('wrong credentials show an error and stay on the login page', async ({ page }) => {
  await page.route('**/api/v1/auth/login', (route) =>
    route.fulfill({ status: 401, json: { title: 'Unauthorized' } }),
  );
  await page.goto('/login');
  await page.getByLabel('Email').fill('eren@example.com');
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.locator('form').getByRole('alert')).toHaveText('Incorrect email or password.');
  await expect(page).toHaveURL(/\/login$/);
});

test('a lockout shows how long to wait', async ({ page }) => {
  await page.route('**/api/v1/auth/login', (route) =>
    route.fulfill({ status: 429, headers: { 'Retry-After': '900' }, json: { title: 'Locked' } }),
  );
  await page.goto('/login');
  await page.getByLabel('Email').fill('eren@example.com');
  await page.getByLabel('Password').fill('whatever');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.locator('form').getByRole('alert')).toContainText('Try again in 15 minutes');
});

test('a new user registers, is signed in and lands on the analyze page', async ({ page }) => {
  await page.route('**/api/v1/auth/register', (route) =>
    route.fulfill({ status: 201, json: user }),
  );
  await page.route('**/api/v1/auth/login', (route) => route.fulfill({ json: user }));
  await page.route('**/api/v1/me', (route) => route.fulfill({ json: user }));

  await page.goto('/register');
  await page.getByLabel('Email').fill('eren@example.com');
  await page.getByLabel('Password', { exact: true }).fill('correct-horse-battery');
  await page.getByLabel('Confirm password').fill('correct-horse-battery');
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/\/analyze$/);
});

test('signing out returns to the login page', async ({ page }) => {
  await page.route('**/api/v1/me', (route) => route.fulfill({ json: user }));
  await page.route('**/api/v1/auth/logout', (route) => route.fulfill({ status: 204 }));
  await page.goto('/analyze');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/login$/);
});
