export class CheckoutPage {
  constructor(page) {
    this.page = page;
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
    this.randomEmail = page.locator('.user__name > input');
    this.placeOrderButton = page.getByText('Place Order');
  }

  async placeOrder(email, country) {
    await this.checkoutButton.click();
    await this.randomEmail.fill(email);
    await this.page.getByPlaceholder('Select Country').pressSequentially(country);
    await this.page.getByRole('button', { name: country }).click();
    await this.placeOrderButton.click();
  }
}
