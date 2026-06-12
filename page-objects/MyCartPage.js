const { expect } = require('@playwright/test');

export class MyCartPage {
  constructor(page) {
    this.page = page;
    this.cartItem = page.locator('#products > .container > div > .ng-star-inserted .card');
    this.navigation = page.locator('nav > ul');
    this.itemId = page.locator('.cartSection > .itemNumber');
  }

  async addProductToTheCart(productName) {
    const item = this.cartItem.filter({ hasText: productName });
    await item.getByRole('button', { name: ' Add To Cart' }).click();
  }

  async navigateToACategory(categoryName) {
    const cartButton = this.navigation.locator('li', { hasText: categoryName });
    await cartButton.click();
  }

  async getItemId() {
    return await this.itemId;
  }
}
