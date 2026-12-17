import { expect, type Locator, type Page } from '@playwright/test';
import type { Product } from '../data/products';
import { parsePrice } from '../utils/money';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage {
  readonly page: Page;
  readonly cards: Locator;
  readonly sortSelect: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;
  readonly pageTitle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cards = page.getByTestId('inventory-item');
    this.sortSelect = page.getByTestId('product-sort-container');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.pageTitle = page.getByTestId('title');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/inventory\.html/);
    await expect(this.cards.first()).toBeVisible();
    await expect(this.pageTitle).toHaveText('Products');
  }

  async productNames(): Promise<string[]> {
    return this.cards.getByTestId('inventory-item-name').allTextContents();
  }

  async productPrices(): Promise<number[]> {
    const prices = await this.cards.getByTestId('inventory-item-price').allTextContents();
    return prices.map((price) => parsePrice(price));
  }

  async priceOf(product: Product): Promise<number> {
    const card = this.cardFor(product);
    return parsePrice(await card.getByTestId('inventory-item-price').textContent());
  }

  cardFor(product: Product): Locator {
    return this.cards.filter({ hasText: product.name });
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption(option);
  }

  async addToCart(product: Product): Promise<void> {
    await this.page.getByTestId(`add-to-cart-${product.slug}`).click();
    await expect(this.page.getByTestId(`remove-${product.slug}`)).toBeVisible();
  }

  async removeFromCart(product: Product): Promise<void> {
    await this.page.getByTestId(`remove-${product.slug}`).click();
    await expect(this.page.getByTestId(`add-to-cart-${product.slug}`)).toBeVisible();
  }

  async cartCount(): Promise<number> {
    if ((await this.cartBadge.count()) === 0) {
      return 0;
    }

    return Number(await this.cartBadge.textContent());
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
