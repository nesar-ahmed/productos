import { expect, test, type Page } from '@playwright/test';

const fakeRegistrationPassword = 'fake-e2e-password';
const fakeAdminPassword = 'fake-admin-password';
const fakeDemoPassword = 'fake-demo-password';

async function logout(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Account menu' }).click();
  await page.getByRole('menuitem', { name: 'Logout' }).click();
  await expect(page).toHaveURL(/\/login$/);
}

test('visitor can register a company workspace and see an empty dashboard', async ({ page }) => {
  const uniqueEmail = `playwright-${Date.now()}@example.com`;
  const companyName = `Playwright Labs ${Date.now()}`;

  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Sign in to ProductOS' })).toBeVisible();

  await page.getByRole('link', { name: 'Create an account' }).click();
  await expect(page).toHaveURL(/\/register$/);

  await page.getByLabel('Full name').fill('Playwright Manufacturer');
  await page.getByLabel('Company name').fill(companyName);
  await page.getByLabel('Work email').fill(uniqueEmail);
  await page.getByLabel('Password', { exact: true }).fill(fakeRegistrationPassword);
  await page.getByLabel('Confirm password').fill(fakeRegistrationPassword);
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByText(companyName).first()).toBeVisible();
  await expect(page.locator('.sidebar-link-static')).toHaveCount(8);
  await expect(page.locator('.sidebar-link-static').filter({ hasText: 'Products' })).toBeVisible();
  await expect(page.getByText('No products yet')).toBeVisible();
  await expect(page.getByText('No lifecycle activity')).toBeVisible();
  await expect(page.locator('.stat-card').filter({ hasText: 'Total products' })).toContainText('0');

  await page.goto('/login');
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto('/register');
  await expect(page).toHaveURL(/\/dashboard$/);

  await logout(page);
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeVisible();

  await page.goto('/register');
  await expect(page).toHaveURL(/\/register$/);
  await expect(
    page.getByRole('heading', { name: 'Start building your product passports' }),
  ).toBeVisible();
});

test('dashboard is scoped to the signed-in user company', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Work email').fill('admin@productos.local');
  await page.getByLabel('Password', { exact: true }).fill(fakeAdminPassword);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByText('Northline Studio').first()).toBeVisible();
  await expect(page.locator('.stat-card').filter({ hasText: 'Total products' })).toContainText('6');
  await expect(page.locator('.stat-card').filter({ hasText: 'Total components' })).toContainText(
    '20',
  );
  await expect(
    page.locator('.stat-card').filter({ hasText: 'Products with passports' }),
  ).toContainText('3');
  await expect(page.getByText('Aurora Modular Lamp', { exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Profile' }).click();
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByRole('heading', { name: 'Account information' })).toBeVisible();
  await expect(page.getByText('Workspace isolation')).toBeVisible();
  await expect(page.getByText('Northline Studio').first()).toBeVisible();

  await page.getByRole('button', { name: 'Account menu' }).click();
  await page.getByRole('menuitem', { name: 'Dashboard' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await logout(page);

  await page.getByLabel('Work email').fill('demo@productos.local');
  await page.getByLabel('Password', { exact: true }).fill(fakeDemoPassword);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByText('Atelier Verde').first()).toBeVisible();
  await expect(page.locator('.stat-card').filter({ hasText: 'Total products' })).toContainText('3');
  await expect(page.getByText('Atelier Ceramic Vase', { exact: true })).toBeVisible();
  await expect(page.getByText('Aurora Modular Lamp', { exact: true })).toHaveCount(0);
});
