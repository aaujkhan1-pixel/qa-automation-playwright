import { expect, test } from '../src/fixtures/test';
import { products } from '../src/data/products';
import { expectMoney, sum } from '../src/utils/money';

test.describe('Checkout', () => {
  test('a customer can complete a purchase end to end', async ({
    signedIn,
    inventoryPage,
    cartPage,
    checkoutStepOnePage,
    checkoutStepTwoPage,
    checkoutCompletePage,
    customer,
  }) => {
    await inventoryPage.addToCart(products.backpack);
    await inventoryPage.addToCart(products.bikeLight);
    await inventoryPage.openCart();
    await cartPage.startCheckout();

    await checkoutStepOnePage.expectLoaded();
    await checkoutStepOnePage.fillDetails(customer);
    await checkoutStepOnePage.continue();

    await checkoutStepTwoPage.expectLoaded();
    expect(await checkoutStepTwoPage.itemNames()).toEqual([
      products.backpack.name,
      products.bikeLight.name,
    ]);

    await checkoutStepTwoPage.finish();
    await checkoutCompletePage.expectOrderConfirmed();
  });

  test('checkout stops when the first name is missing', async ({
    signedIn,
    inventoryPage,
    cartPage,
    checkoutStepOnePage,
    checkoutStepTwoPage,
    customer,
  }) => {
    await inventoryPage.addToCart(products.backpack);
    await inventoryPage.openCart();
    await cartPage.startCheckout();

    await checkoutStepOnePage.expectLoaded();
    await checkoutStepOnePage.lastNameInput.fill(customer.lastName);
    await checkoutStepOnePage.postalCodeInput.fill(customer.postalCode);
    await checkoutStepOnePage.continue();

    await checkoutStepOnePage.expectError('First Name is required');
    await expect(checkoutStepOnePage.page).toHaveURL(/checkout-step-one\.html/);
    await expect(checkoutStepTwoPage.totalLabel).toBeHidden();
  });

  test('the order total equals the item total plus tax', async ({
    signedIn,
    inventoryPage,
    cartPage,
    checkoutStepOnePage,
    checkoutStepTwoPage,
    customer,
  }) => {
    const basket = [products.backpack, products.bikeLight];
    const expectedItemTotal = sum(
      await Promise.all(basket.map((product) => inventoryPage.priceOf(product))),
    );

    for (const product of basket) {
      await inventoryPage.addToCart(product);
    }

    await inventoryPage.openCart();
    await cartPage.startCheckout();
    await checkoutStepOnePage.fillDetails(customer);
    await checkoutStepOnePage.continue();
    await checkoutStepTwoPage.expectLoaded();

    const subtotal = await checkoutStepTwoPage.subtotal();
    const tax = await checkoutStepTwoPage.tax();
    const total = await checkoutStepTwoPage.total();

    expectMoney(subtotal, expectedItemTotal);
    expectMoney(total, subtotal + tax);
    expect(tax).toBeGreaterThan(0);
  });
});
