import { expect, test } from '../src/fixtures/test';
import { products } from '../src/data/products';

test.describe('Cart', () => {
  test('adding one product updates the badge and shows the product in the cart', async ({
    signedIn,
    inventoryPage,
    cartPage,
  }) => {
    await inventoryPage.addToCart(products.backpack);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.openCart();
    await cartPage.expectLoaded();

    expect(await cartPage.itemNames()).toEqual([products.backpack.name]);
    expect(await cartPage.itemPrices()).toEqual([products.backpack.price]);
  });

  test('adding two products keeps the badge count in step with the cart', async ({
    signedIn,
    inventoryPage,
    cartPage,
  }) => {
    await inventoryPage.addToCart(products.backpack);
    await inventoryPage.addToCart(products.bikeLight);
    expect(await inventoryPage.cartCount()).toBe(2);

    await inventoryPage.openCart();
    await cartPage.expectLoaded();

    expect(await cartPage.itemNames()).toEqual([products.backpack.name, products.bikeLight.name]);
  });

  test('removing the only product empties the cart and hides the badge', async ({
    signedIn,
    inventoryPage,
    cartPage,
  }) => {
    await inventoryPage.addToCart(products.onesie);
    await inventoryPage.openCart();
    await cartPage.expectLoaded();

    await cartPage.remove(products.onesie);

    await cartPage.expectEmpty();
    expect(await cartPage.itemNames()).toEqual([]);
  });
});
