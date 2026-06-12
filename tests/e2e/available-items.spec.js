import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
dotenv.config();
import { LoginPage } from '../../page-objects/LoginPage.js';

const email = process.env.EMAIL;
const password = process.env.PASSWORD;
const productName = 'ADIDAS ORIGINAL';

test.describe('Product page', async () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('#/auth/login');

    const loginPage = new LoginPage(page);
    await loginPage.validLogin(email, password);
    await expect(page).toHaveURL('#/dashboard/dash');
  });

  test('Can click on view for the first item on the page', async ({ page }) => {
    const adidasItem = page.locator('#products > .container > div > .ng-star-inserted .card').filter({ hasText: productName });
    await adidasItem.getByRole('button', { name: 'View' }).click();
    await expect(page).toHaveURL(/product-details/);
    await expect(page.locator('h2')).toContainText(productName);
  });

  test('Verify that at least one product is on the page', async ({ page }) => {
    const items = await page.locator('#products > .container > div > .ng-star-inserted .card').count();
    await page.waitForLoadState('networkidle');
    await expect(items).toBeGreaterThan(0);
  });
});
