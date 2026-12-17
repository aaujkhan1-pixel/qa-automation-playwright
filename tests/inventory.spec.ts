import { expect, test } from '../src/fixtures/test';
import { productCount, products } from '../src/data/products';

test.describe('Product list and sorting', () => {
  test('sorting by price low to high orders every price correctly', async ({ signedIn, inventoryPage }) => {
    const before = await inventoryPage.productPrices();

    await inventoryPage.sortBy('lohi');
    const after = await inventoryPage.productPrices();

    expect(after).toEqual([...after].sort((a, b) => a - b));
    expect(after[0]).toBe(Math.min(...before));
    expect(after[after.length - 1]).toBe(Math.max(...before));

    // Sorting must reorder the list, not lose products.
    await expect(inventoryPage.cards).toHaveCount(productCount);
  });

  test('sorting by name Z to A orders names in reverse alphabetical order', async ({ signedIn, inventoryPage }) => {
    await inventoryPage.sortBy('za');
    const names = await inventoryPage.productNames();

    expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));
    expect(names[0]).toBe('Test.allTheThings() T-Shirt (Red)');
    expect(names[names.length - 1]).toBe('Sauce Labs Backpack');
  });

  test('every product card shows a name, a price and a working add button', async ({ signedIn, inventoryPage }) => {
    await expect(inventoryPage.cards).toHaveCount(productCount);

    for (const card of await inventoryPage.cards.all()) {
      await expect(card.getByTestId('inventory-item-name')).not.toBeEmpty();
      await expect(card.getByTestId('inventory-item-price')).toHaveText(/^\$\d+\.\d{2}$/);
      await expect(card.getByRole('button', { name: 'Add to cart' })).toBeEnabled();
    }

    // The price shown on the card is the price the shop charges for that product.
    expect(await inventoryPage.priceOf(products.fleeceJacket)).toBe(products.fleeceJacket.price);
  });
});
