import { expect, test } from '../src/fixtures/test';
import { productCount, products } from '../src/data/products';
import { users } from '../src/data/users';

test.describe('Login', () => {
  test('a valid user signs in and sees the full product list', async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(users.standard.username, users.standard.password);

    await inventoryPage.expectLoaded();
    await expect(inventoryPage.cards).toHaveCount(productCount);

    const names = await inventoryPage.productNames();
    expect(names).toContain(products.backpack.name);

    const firstCard = inventoryPage.cards.first();
    await expect(firstCard.getByTestId('inventory-item-name')).not.toBeEmpty();
    await expect(firstCard.getByTestId('inventory-item-price')).toHaveText(/^\$\d+\.\d{2}$/);
    await expect(firstCard.getByRole('button', { name: 'Add to cart' })).toBeEnabled();
  });

  test('a wrong password is rejected and no session is created', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.login(users.standard.username, 'not-the-password');

    await loginPage.expectError('Username and password do not match any user in this service');
    await expect(page).toHaveURL('https://www.saucedemo.com/');

    // No session was created, so the product page sends the user back with an error.
    await page.goto('/inventory.html');
    await loginPage.expectError('You can only access');
  });

  test('a locked out account cannot sign in', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.login(users.lockedOut.username, users.lockedOut.password);

    await loginPage.expectError('Sorry, this user has been locked out');
    await expect(page).not.toHaveURL(/inventory\.html/);
  });

  test('submitting an empty form shows a required field error', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.submitEmptyForm();

    await loginPage.expectError('Username is required');
  });
});
