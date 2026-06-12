// @ts-check
import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
dotenv.config();
import { LoginPage } from '../../page-objects/LoginPage.js';

const email = process.env.EMAIL;
const password = process.env.PASSWORD;

test.describe('Login page', async () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('#/auth/login');
  });

  test('Successfully can login to the website', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.validLogin(email, password);
    await expect(page).toHaveURL('#/dashboard/dash');
  });
});
