import { expect, type Locator, type Page } from '@playwright/test';
import type { Product } from '../data/products';
import { parsePrice } from '../utils/money';

export class CartPage {
  readonly page: Page;
  readonly items: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;
  readonly cartBadge: Locator;

  constructor(page: Page) {
    this.page = page;
    this.items = page.getByTestId('inventory-item');
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/cart\.html/);
    await expect(this.page.getByTestId('title')).toHaveText('Your Cart');
  }

  async itemNames(): Promise<string[]> {
    return this.items.getByTestId('inventory-item-name').allTextContents();
  }

  async itemPrices(): Promise<number[]> {
    const prices = await this.items.getByTestId('inventory-item-price').allTextContents();
    return prices.map((price) => parsePrice(price));
  }

  async remove(product: Product): Promise<void> {
    await this.page.getByTestId(`remove-${product.slug}`).click();
  }

  async expectEmpty(): Promise<void> {
    await expect(this.items).toHaveCount(0);
    await expect(this.cartBadge).toBeHidden();
  }

  async startCheckout(): Promise<void> {
    await this.checkoutButton.click();
    await expect(this.page).toHaveURL(/checkout-step-one\.html/);
  }
}
