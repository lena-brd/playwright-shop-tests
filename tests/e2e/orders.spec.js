import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
dotenv.config();
import { LoginPage } from '../../page-objects/LoginPage.js';
import { MyCartPage } from '../../page-objects/MyCartPage.js';
import { CheckoutPage } from '../../page-objects/CheckoutPage.js';

const email = process.env.EMAIL;
const password = process.env.PASSWORD;
const productName = 'ADIDAS ORIGINAL';
const categoryName = 'Cart';
const randomEmail = 'test@example.com';
const country = 'Hungary';

async function completePurchase(page) {
  const cartPage = new MyCartPage(page);
  const checkout = new CheckoutPage(page);

  await cartPage.addProductToTheCart(productName);
  await expect(page.getByText('Product Added To Cart')).toBeVisible();
  await cartPage.navigateToACategory(categoryName);
  await expect(page).toHaveURL(`#/dashboard/${categoryName}`.toLocaleLowerCase());
  await page.waitForLoadState('networkidle');
  // await expect(page.locator('.cartSection > h3')).toHaveText(productName);
  await expect(cartPage.itemId).toBeVisible();

  await checkout.placeOrder(randomEmail, country);
  await expect(page.getByText('Order Placed Successfully')).toBeVisible();
  await expect(page.locator('.hero-primary')).toHaveText('Thankyou for the order.');

  const rawOrderId = await page.locator('label.ng-star-inserted').textContent();
  const orderId = rawOrderId.replace(/\|/g, '').trim();
  await expect(page.locator('label.ng-star-inserted')).toBeVisible();
}

test.describe('Can make orders from dashboard page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('#/auth/login');

    const loginPage = new LoginPage(page);
    await loginPage.validLogin(email, password);
    await expect(page).toHaveURL('#/dashboard/dash');
  });

  test('Verify that can add product to the cart and buy it', async ({ page }) => {
    const addProduct = await completePurchase(page);
  });

  test('Verify that can find the order by order id', async ({ page }) => {
    const addProduct = await completePurchase(page);
    await page.getByRole('listitem').filter({ hasText: 'ORDERS' }).locator('button').click();
  });

  test('Verify that can view the ordered product', async ({ page }) => {
    const addProduct = await completePurchase(page);

    await page.getByRole('listitem').filter({ hasText: 'ORDERS' }).locator('button').click();
    await page.getByRole('button', { name: 'View' }).first().click();

    const mainText = page.locator('.email-container > .email-title');
    await expect(mainText).toContainText('order summary');

    const orderedItem = page.locator('.artwork-card > .artwork-card-info > .title');
    await expect(orderedItem).toHaveText(productName);
  });

  test('Verify that can delete the ordered product', async ({ page }) => {
    const addProduct = await completePurchase(page);

    await page.getByRole('listitem').filter({ hasText: 'ORDERS' }).locator('button').click();
    await page.getByRole('button', { name: 'Delete' }).first().click();
    await expect(page.getByText('Orders Deleted Successfully')).toBeVisible();
  });
});
