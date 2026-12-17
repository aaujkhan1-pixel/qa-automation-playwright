import { expect, type Locator, type Page } from '@playwright/test';
import { parsePrice } from '../utils/money';

export class CheckoutStepTwoPage {
  readonly page: Page;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly items: Locator;

  constructor(page: Page) {
    this.page = page;
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
    this.items = page.getByTestId('inventory-item');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/checkout-step-two\.html/);
    await expect(this.totalLabel).toBeVisible();
  }

  async subtotal(): Promise<number> {
    return parsePrice(await this.subtotalLabel.textContent());
  }

  async tax(): Promise<number> {
    return parsePrice(await this.taxLabel.textContent());
  }

  async total(): Promise<number> {
    return parsePrice(await this.totalLabel.textContent());
  }

  async itemNames(): Promise<string[]> {
    return this.items.getByTestId('inventory-item-name').allTextContents();
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
